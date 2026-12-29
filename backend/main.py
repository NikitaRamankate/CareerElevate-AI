import time
from collections import defaultdict, deque
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import JSONResponse

from config import (
    BREVO_API_KEY,
    BREVO_SENDER_EMAIL,
    CORS_ORIGINS,
    GEMINI_API_KEY,
    GROQ_API_KEY,
    JDOODLE_CLIENT_ID,
    JDOODLE_CLIENT_SECRET,
    OPENROUTER_API_KEY,
    RAPIDAPI_KEY,
)
from database import check_mongo_connection, ensure_indexes
from llm_service import LLMUnavailable
from routers import auth, code_and_prep, interview, jobs, resume


@asynccontextmanager
async def lifespan(app: FastAPI):
    if await check_mongo_connection():
        try:
            await ensure_indexes()
        except Exception as e:
            print("Index creation failed:", e)
    yield


app = FastAPI(
    title="CareerElevate AI API",
    description="Unified fullstack API combining Career Elevate and PrepMate AI.",
    version="2.0.0",
    lifespan=lifespan,
)

# Lightweight per-IP sliding-window rate limiter for sensitive endpoints
_RATE_BUCKETS: dict[str, deque[float]] = defaultdict(deque)
_RATE_LIMITS = {
    "/api/auth/login": (20, 60),
    "/api/auth/register": (10, 60),
    "/api/auth/forgot-password": (5, 60),
    "/api/auth/reset-password": (10, 60),
    "/api/code/execute": (30, 60),
}


@app.middleware("http")
async def security_and_rate_limit_middleware(request: Request, call_next):
    path = request.url.path
    if path in _RATE_LIMITS and request.method == "POST":
        limit, window = _RATE_LIMITS[path]
        client_ip = request.client.host if request.client else "unknown"
        bucket_key = f"{client_ip}:{path}"
        now = time.monotonic()
        dq = _RATE_BUCKETS[bucket_key]
        while dq and now - dq[0] > window:
            dq.popleft()
        if len(dq) >= limit:
            return JSONResponse(
                status_code=429,
                content={"detail": "Too many requests. Please wait a minute and try again."},
            )
        dq.append(now)

    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response


app.add_middleware(GZipMiddleware, minimum_size=1000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(LLMUnavailable)
async def llm_unavailable_handler(request: Request, exc: LLMUnavailable):
    return JSONResponse(
        status_code=503,
        content={"detail": str(exc) or "AI service is busy right now. Please try again in a minute."},
    )


@app.get("/")
def home():
    return {"message": "CareerElevate AI unified backend running", "version": "2.0.0"}


@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "capabilities": {
            "ai": bool(GROQ_API_KEY or OPENROUTER_API_KEY or GEMINI_API_KEY),
            "jobs": bool(RAPIDAPI_KEY),
            "code_execution": bool(JDOODLE_CLIENT_ID and JDOODLE_CLIENT_SECRET),
            "email": bool(BREVO_API_KEY and BREVO_SENDER_EMAIL),
        },
    }


app.include_router(auth.router)
app.include_router(resume.router)
app.include_router(jobs.router)
app.include_router(interview.router)
app.include_router(code_and_prep.router)
