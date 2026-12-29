from datetime import datetime

import httpx
from fastapi import APIRouter, Depends

from config import JDOODLE_CLIENT_ID, JDOODLE_CLIENT_SECRET
from database import coding_submissions_collection, practice_progress_collection
from deps import ai_quota, get_current_user, get_optional_user
from llm_service import validate_code_with_ai
from models import (
    CodeExecuteIn,
    CodeValidateIn,
    CodingSubmissionIn,
    PracticeProgressUpdateIn,
)

router = APIRouter(prefix="/api", tags=["code-and-prep"])


# ── Server-side JDoodle Code Execution ───────────────
# Replaces Career Elevate's Vercel-only /api/jdoodle/execute.js serverless function.
@router.post("/code/execute")
async def execute_code(body: CodeExecuteIn):
    if not JDOODLE_CLIENT_ID or not JDOODLE_CLIENT_SECRET:
        return {
            "error": "JDoodle credentials are not configured on the backend server. Set JDOODLE_CLIENT_ID and JDOODLE_CLIENT_SECRET in backend/.env — or use 'AI Validate' to trace test cases automatically.",
            "compilationStatus": "unavailable",
        }

    try:
        async with httpx.AsyncClient(timeout=25) as client:
            resp = await client.post(
                "https://api.jdoodle.com/v1/execute",
                json={
                    "clientId": JDOODLE_CLIENT_ID,
                    "clientSecret": JDOODLE_CLIENT_SECRET,
                    "script": body.script,
                    "stdin": body.stdin or "",
                    "language": body.language,
                    "versionIndex": body.versionIndex or "0",
                },
            )
            return resp.json()
    except Exception as exc:
        return {
            "error": f"Failed to execute code: {exc}",
            "compilationStatus": "failure",
        }


# ── AI Code Validation (works even without JDoodle!) ─
@router.post("/code/validate")
async def validate_code(body: CodeValidateIn, user: dict | None = Depends(get_optional_user)):
    test_cases = [tc.model_dump() for tc in body.testCases]
    if user:
        async with ai_quota(user["user_id"]):
            return await validate_code_with_ai(body.code, body.language, test_cases)
    return await validate_code_with_ai(body.code, body.language, test_cases)


# ── Coding Submissions (MongoDB persistence) ─────────
@router.post("/code/submissions")
async def save_submission(body: CodingSubmissionIn, user: dict = Depends(get_current_user)):
    now = datetime.utcnow()
    doc = {
        "user_id": user["user_id"],
        "problem_id": body.problem_id,
        "title": body.title,
        "language": body.language,
        "code": body.code,
        "passed": body.passed,
        "total": body.total,
        "status": body.status,
        "submitted_at": now,
    }
    result = await coding_submissions_collection.insert_one(doc)

    if body.status == "solved":
        await practice_progress_collection.update_one(
            {"user_id": user["user_id"]},
            {
                "$addToSet": {"solved_problems": body.problem_id},
                "$set": {"updated_at": now},
            },
            upsert=True,
        )

    return {"id": str(result.inserted_id), "status": body.status}


@router.get("/code/submissions")
async def list_submissions(user: dict = Depends(get_current_user)):
    cursor = (
        coding_submissions_collection.find({"user_id": user["user_id"]})
        .sort("submitted_at", -1)
        .limit(50)
    )
    items = []
    async for doc in cursor:
        items.append({
            "id": str(doc["_id"]),
            "problem_id": doc["problem_id"],
            "title": doc.get("title", ""),
            "language": doc["language"],
            "passed": doc["passed"],
            "total": doc["total"],
            "status": doc["status"],
            "submitted_at": doc["submitted_at"].isoformat(),
        })
    return {"submissions": items}


# ── Company Prep & Practice Progress (MongoDB sync) ──
@router.get("/prep/progress")
async def get_progress(user: dict = Depends(get_current_user)):
    doc = await practice_progress_collection.find_one({"user_id": user["user_id"]}) or {}
    return {
        "solved_problems": doc.get("solved_problems", []),
        "mock_tests": doc.get("mock_tests", [])[-20:],
        "category_practice": doc.get("category_practice", {}),
        "daily_challenges": doc.get("daily_challenges", []),
        "completed_guide_days": doc.get("completed_guide_days", {}),
    }


@router.post("/prep/progress")
async def update_progress(body: PracticeProgressUpdateIn, user: dict = Depends(get_current_user)):
    uid = user["user_id"]
    now = datetime.utcnow()
    update: dict = {"$set": {"updated_at": now}}
    add_to_set: dict = {}
    push: dict = {}

    if body.solved_problems is not None:
        add_to_set["solved_problems"] = {"$each": body.solved_problems}
    if body.daily_challenge_completed:
        add_to_set["daily_challenges"] = body.daily_challenge_completed
    if body.mock_test_result:
        push["mock_tests"] = {
            **body.mock_test_result,
            "completed_at": now.isoformat(),
        }
    if body.category_practice:
        for cat, val in body.category_practice.items():
            update["$set"][f"category_practice.{cat}"] = val
    if body.completed_guide_days:
        for guide_key, days in body.completed_guide_days.items():
            update["$set"][f"completed_guide_days.{guide_key}"] = days

    if add_to_set:
        update["$addToSet"] = add_to_set
    if push:
        update["$push"] = push

    await practice_progress_collection.update_one({"user_id": uid}, update, upsert=True)
    return await get_progress(user)
