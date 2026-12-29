import secrets
from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException
from starlette.concurrency import run_in_threadpool

from auth import create_token, hash_password, verify_password
from config import FRONTEND_URL
from database import (
    applied_jobs_collection,
    coding_submissions_collection,
    email_verifications_collection,
    interviews_collection,
    password_resets_collection,
    practice_progress_collection,
    resumes_collection,
    users_collection,
)
from deps import get_current_user, to_object_id
from mailer import email_enabled, send_password_reset_email, send_verification_email
from models import (
    ForgotPasswordIn,
    LoginUser,
    ProfileUpdate,
    RegisterUser,
    ResetPasswordIn,
    VerifyEmailIn,
)

router = APIRouter(prefix="/api/auth", tags=["auth"])


async def _issue_verification_token(user_id: str, email: str, name: str) -> bool:
    token = secrets.token_urlsafe(32)
    await email_verifications_collection.update_one(
        {"user_id": user_id},
        {
            "$set": {
                "_id": token,
                "user_id": user_id,
                "email": email,
                "expires_at": datetime.utcnow() + timedelta(hours=24),
            }
        },
        upsert=True,
    )
    verify_url = f"{FRONTEND_URL.rstrip('/')}/verify-email?token={token}"
    try:
        return await send_verification_email({"email": email, "name": name}, verify_url)
    except Exception as exc:
        print("Verification email send failed:", exc)
        return False


@router.post("/register")
async def register(user: RegisterUser):
    email = user.email.lower().strip()
    existing_user = await users_collection.find_one({"email": email}, {"_id": 1})

    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    name = user.name.strip()
    new_user = {
        "name": name,
        "email": email,
        "password": await run_in_threadpool(hash_password, user.password),
        "email_verified": False,
        "target_role": "",
        "location": "",
        "experience_level": "entry",
        "created_at": datetime.utcnow(),
    }

    result = await users_collection.insert_one(new_user)
    user_id = str(result.inserted_id)

    # Best-effort verification email (does not block signup if email service is busy)
    if email_enabled():
        await _issue_verification_token(user_id, email, name)

    token = create_token({"user_id": user_id, "email": email})
    return {"message": "User registered successfully", "token": token}


@router.post("/login")
async def login(user: LoginUser):
    email = user.email.lower().strip()
    db_user = await users_collection.find_one({"email": email}, {"password": 1, "email": 1})

    if not db_user:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    if not await run_in_threadpool(verify_password, user.password, db_user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_token({"user_id": str(db_user["_id"]), "email": db_user["email"]})
    return {"message": "Login successful", "token": token}


@router.post("/forgot-password")
async def forgot_password(body: ForgotPasswordIn):
    email = body.email.lower().strip()
    db_user = await users_collection.find_one({"email": email}, {"name": 1, "email": 1})
    # Always return a generic success message to prevent email enumeration
    if db_user and email_enabled():
        token = secrets.token_urlsafe(32)
        await password_resets_collection.insert_one({
            "_id": token,
            "user_id": str(db_user["_id"]),
            "email": email,
            "expires_at": datetime.utcnow() + timedelta(hours=1),
        })
        reset_url = f"{FRONTEND_URL.rstrip('/')}/reset-password?token={token}"
        try:
            await send_password_reset_email(
                {"email": email, "name": db_user.get("name", "")}, reset_url
            )
        except Exception as exc:
            print("Password reset email failed:", exc)

    return {
        "message": "If an account exists for that email, a password reset link has been sent."
    }


@router.post("/reset-password")
async def reset_password(body: ResetPasswordIn):
    doc = await password_resets_collection.find_one({"_id": body.token})
    if not doc or doc["expires_at"] <= datetime.utcnow():
        raise HTTPException(status_code=400, detail="Reset link is invalid or has expired.")

    hashed = await run_in_threadpool(hash_password, body.new_password)
    await users_collection.update_one(
        {"_id": to_object_id(doc["user_id"])},
        {"$set": {"password": hashed}},
    )
    await password_resets_collection.delete_many({"user_id": doc["user_id"]})
    return {"message": "Password updated successfully. You can now sign in."}


@router.post("/send-verification")
async def resend_verification(user: dict = Depends(get_current_user)):
    db_user = await users_collection.find_one(
        {"_id": to_object_id(user["user_id"])}, {"name": 1, "email": 1, "email_verified": 1}
    )
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    if db_user.get("email_verified"):
        return {"message": "Your email is already verified.", "sent": False}
    if not email_enabled():
        raise HTTPException(status_code=503, detail="Email service is not configured on the server.")
    sent = await _issue_verification_token(
        str(db_user["_id"]), db_user["email"], db_user.get("name", "")
    )
    if not sent:
        raise HTTPException(status_code=502, detail="Could not send verification email right now.")
    return {"message": "Verification email sent. Check your inbox.", "sent": True}


@router.post("/verify-email")
async def verify_email(body: VerifyEmailIn):
    doc = await email_verifications_collection.find_one({"_id": body.token})
    if not doc or doc["expires_at"] <= datetime.utcnow():
        raise HTTPException(status_code=400, detail="Verification link is invalid or has expired.")

    await users_collection.update_one(
        {"_id": to_object_id(doc["user_id"])},
        {"$set": {"email_verified": True, "verified_at": datetime.utcnow()}},
    )
    await email_verifications_collection.delete_one({"_id": body.token})
    return {"message": "Email verified successfully."}


@router.get("/me")
async def get_current_user_profile(user: dict = Depends(get_current_user)):
    db_user = await users_collection.find_one(
        {"_id": to_object_id(user["user_id"])},
        {
            "name": 1,
            "email": 1,
            "email_verified": 1,
            "resume_file": 1,
            "resume_skills": 1,
            "resume_updated_at": 1,
            "target_role": 1,
            "location": 1,
            "experience_level": 1,
            "created_at": 1,
        },
    )

    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")

    return {
        "id": str(db_user["_id"]),
        "name": db_user["name"],
        "email": db_user["email"],
        "email_verified": bool(db_user.get("email_verified", False)),
        "resume_file": db_user.get("resume_file"),
        "resume_skills": db_user.get("resume_skills", []),
        "resume_updated_at": db_user["resume_updated_at"].isoformat() if db_user.get("resume_updated_at") else None,
        "target_role": db_user.get("target_role", ""),
        "location": db_user.get("location", ""),
        "experience_level": db_user.get("experience_level", "entry"),
        "created_at": db_user["created_at"].isoformat() if db_user.get("created_at") else None,
    }


@router.patch("/me")
async def update_profile(body: ProfileUpdate, user: dict = Depends(get_current_user)):
    changes = body.model_dump(exclude_unset=True)
    if not changes:
        raise HTTPException(status_code=400, detail="Nothing to update")
    await users_collection.update_one(
        {"_id": to_object_id(user["user_id"])},
        {"$set": changes},
    )
    return await get_current_user_profile(user)


@router.get("/stats")
async def get_user_stats(user: dict = Depends(get_current_user)):
    uid = user["user_id"]

    guides_count = await resumes_collection.count_documents({"user_id": uid})
    applied_cursor = applied_jobs_collection.find(
        {"user_id": uid}, {"status": 1, "title": 1, "company": 1, "applied_at": 1}
    )
    applied_jobs = [doc async for doc in applied_cursor]

    interviews_cursor = interviews_collection.find(
        {"user_id": uid},
        {"role": 1, "status": 1, "overall_score": 1, "created_at": 1},
    ).sort("created_at", -1)
    interviews = [doc async for doc in interviews_cursor]

    completed_interviews = [
        i for i in interviews if i.get("status") == "completed" and i.get("overall_score") is not None
    ]
    avg_interview_score = (
        round(sum(i["overall_score"] for i in completed_interviews) / len(completed_interviews))
        if completed_interviews
        else None
    )

    progress_doc = await practice_progress_collection.find_one({"user_id": uid}) or {}
    solved_problems = progress_doc.get("solved_problems", [])
    mock_tests = progress_doc.get("mock_tests", [])
    submissions_count = await coding_submissions_collection.count_documents({"user_id": uid})

    status_counts = {
        "shortlisted": 0,
        "applied": 0,
        "online_test": 0,
        "interview": 0,
        "offer": 0,
        "rejected": 0,
    }
    for j in applied_jobs:
        st = j.get("status", "applied")
        if st in status_counts:
            status_counts[st] += 1

    activity = []
    for j in sorted(applied_jobs, key=lambda x: x.get("applied_at") or datetime.min, reverse=True)[:3]:
        activity.append({
            "type": "application",
            "title": f"Tracked {j.get('title') or 'Role'} at {j.get('company') or 'Company'}",
            "status": j.get("status", "applied"),
            "timestamp": j["applied_at"].isoformat() if j.get("applied_at") else None,
        })
    for iv in interviews[:3]:
        activity.append({
            "type": "interview",
            "title": f"Mock interview: {iv.get('role', 'Interview')}",
            "status": iv.get("status", "in_progress"),
            "score": iv.get("overall_score"),
            "timestamp": iv["created_at"].isoformat() if iv.get("created_at") else None,
        })
    activity.sort(key=lambda a: a.get("timestamp") or "", reverse=True)

    return {
        "prep_guides": guides_count,
        "applications_total": len(applied_jobs),
        "applications_by_status": status_counts,
        "interviews_total": len(interviews),
        "interviews_completed": len(completed_interviews),
        "avg_interview_score": avg_interview_score,
        "coding_solved": len(solved_problems),
        "coding_submissions": submissions_count,
        "mock_tests_taken": len(mock_tests),
        "daily_streak_days": len(progress_doc.get("daily_challenges", [])),
        "recent_activity": activity[:6],
    }
