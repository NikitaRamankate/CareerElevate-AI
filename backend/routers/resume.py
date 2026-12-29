import asyncio
from datetime import datetime

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from starlette.concurrency import run_in_threadpool

from ats_scorer import compute_ats_analysis
from database import applied_jobs_collection, cache_get, cache_set, resumes_collection, users_collection
from deps import ai_quota, content_hash, get_current_user, to_object_id
from llm_service import generate_application_kit, generate_preparation_guide, tailor_resume
from matching import extract_skills
from models import ApplicationKitRequest, TailorRequest
from pdf_reader import extract_resume_text

router = APIRouter(prefix="/api/resume", tags=["resume"])

MAX_RESUME_BYTES = 5 * 1024 * 1024
WEEK = 7 * 24 * 3600


async def _read_and_validate_resume(resume: UploadFile) -> str:
    data = await resume.read()
    if len(data) > MAX_RESUME_BYTES:
        raise HTTPException(status_code=413, detail="Resume must be smaller than 5 MB")

    filename = resume.filename or ""
    lower = filename.lower()
    is_pdf = data.startswith(b"%PDF") or lower.endswith(".pdf")
    is_docx = data.startswith(b"PK\x03\x04") or lower.endswith(".docx")
    if not (is_pdf or is_docx):
        raise HTTPException(status_code=400, detail="Only PDF and DOCX files are supported")

    try:
        text = await run_in_threadpool(extract_resume_text, data, filename)
    except Exception:
        raise HTTPException(status_code=400, detail="Could not read this file. Make sure it is a valid PDF or DOCX.")

    if not text.strip():
        raise HTTPException(status_code=400, detail="Could not extract readable text from this resume")
    return text


@router.post("/ats-scan")
async def ats_scan(
    resume: UploadFile = File(...),
    jobDescription: str = Form(""),
    user: dict = Depends(get_current_user),
):
    """Instant, explainable deterministic ATS score & breakdown (PDF or DOCX, zero AI quota used)."""
    resume_text = await _read_and_validate_resume(resume)
    analysis = compute_ats_analysis(resume_text, jobDescription)
    now = datetime.utcnow()
    resume_skills = sorted(extract_skills(resume_text))

    await users_collection.update_one(
        {"_id": to_object_id(user["user_id"])},
        {
            "$set": {
                "resume_text": resume_text[:20000],
                "resume_skills": resume_skills,
                "resume_file": resume.filename,
                "resume_updated_at": now,
                "last_ats_score": analysis["ats_score"],
            }
        },
    )

    return {
        "resume_file": resume.filename,
        "resume_skills": resume_skills,
        "ats_analysis": analysis,
    }


@router.post("/upload")
async def upload_resume(
    resume: UploadFile = File(...),
    jobDescription: str = Form(...),
    user: dict = Depends(get_current_user),
):
    resume_text = await _read_and_validate_resume(resume)
    ats_analysis = compute_ats_analysis(resume_text, jobDescription)

    cache_key = "guide:" + content_hash(resume_text, jobDescription)
    preparation_guide = await cache_get(cache_key)

    if preparation_guide is None:
        async with ai_quota(user["user_id"]):
            preparation_guide = await generate_preparation_guide(resume_text, jobDescription)
        await cache_set(cache_key, preparation_guide, WEEK)

    now = datetime.utcnow()
    resume_skills = sorted(extract_skills(resume_text))

    await asyncio.gather(
        users_collection.update_one(
            {"_id": to_object_id(user["user_id"])},
            {
                "$set": {
                    "resume_text": resume_text[:20000],
                    "resume_skills": resume_skills,
                    "resume_file": resume.filename,
                    "resume_updated_at": now,
                    "last_ats_score": ats_analysis["ats_score"],
                }
            },
        ),
        resumes_collection.insert_one({
            "user_id": user["user_id"],
            "resume_file": resume.filename,
            "job_description": jobDescription,
            "preparation_guide": preparation_guide,
            "ats_analysis": ats_analysis,
            "uploaded_at": now,
        }),
    )

    return {
        "message": "Resume analyzed successfully",
        "resume_file": resume.filename,
        "resume_skills": resume_skills,
        "ats_analysis": ats_analysis,
        "preparation_guide": preparation_guide,
    }


@router.get("/history")
async def get_resume_history(user: dict = Depends(get_current_user)):
    cursor = resumes_collection.find(
        {"user_id": user["user_id"]},
        {"resume_file": 1, "job_description": 1, "preparation_guide": 1, "ats_analysis": 1, "uploaded_at": 1},
    ).sort("uploaded_at", -1).limit(50)

    history = []
    async for item in cursor:
        uploaded_at = item.get("uploaded_at")
        history.append({
            "id": str(item["_id"]),
            "resume_file": item.get("resume_file"),
            "job_description": item.get("job_description"),
            "preparation_guide": item.get("preparation_guide"),
            "ats_analysis": item.get("ats_analysis"),
            "uploaded_at": uploaded_at.strftime("%Y-%m-%d %H:%M:%S") if uploaded_at else "",
        })

    return {"history": history}


@router.delete("/history/{history_id}")
async def delete_resume_history(history_id: str, user: dict = Depends(get_current_user)):
    result = await resumes_collection.delete_one({
        "_id": to_object_id(history_id),
        "user_id": user["user_id"],
    })

    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="History not found")

    return {"message": "History deleted successfully"}


@router.post("/tailor")
async def tailor_resume_for_job(body: TailorRequest, user: dict = Depends(get_current_user)):
    db_user = await users_collection.find_one(
        {"_id": to_object_id(user["user_id"])}, {"resume_text": 1}
    )
    resume_text = (db_user or {}).get("resume_text")

    if not resume_text:
        raise HTTPException(
            status_code=400,
            detail="Upload your resume on the dashboard first",
        )

    cache_key = "tailor:" + content_hash(resume_text, body.job_description)
    result = await cache_get(cache_key)

    if result is None:
        async with ai_quota(user["user_id"]):
            result = await tailor_resume(resume_text, body.job_description, body.title, body.company)
        await cache_set(cache_key, result, WEEK)

    return result


@router.post("/application-kit")
async def application_kit(body: ApplicationKitRequest, user: dict = Depends(get_current_user)):
    db_user = await users_collection.find_one(
        {"_id": to_object_id(user["user_id"])}, {"resume_text": 1}
    )
    resume_text = (db_user or {}).get("resume_text")
    if not resume_text:
        raise HTTPException(status_code=400, detail="Upload your resume on the dashboard first")

    title, company, description = body.title, body.company, body.job_description
    job_filter = None
    if body.job_id:
        job_filter = {"_id": to_object_id(body.job_id), "user_id": user["user_id"]}
        job = await applied_jobs_collection.find_one(job_filter)
        if not job:
            raise HTTPException(status_code=404, detail="Job not found")
        title = title or job.get("title") or ""
        company = company or job.get("company") or ""
        description = description or job.get("description") or ""

    if not (title or description).strip():
        raise HTTPException(status_code=400, detail="Add a job title or description first")

    cache_key = "kit:" + content_hash(resume_text, title, company, description)
    kit = await cache_get(cache_key)
    if kit is None:
        async with ai_quota(user["user_id"]):
            kit = await generate_application_kit(resume_text, description, title, company)
        await cache_set(cache_key, kit, WEEK)

    if job_filter:
        await applied_jobs_collection.update_one(job_filter, {"$set": {"kit": kit}})

    return kit
