from typing import Any, Literal, Optional

from pydantic import BaseModel, EmailStr, Field


# ── Auth & Profile ───────────────────────────────────
class RegisterUser(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)


class LoginUser(BaseModel):
    email: EmailStr
    password: str


class ForgotPasswordIn(BaseModel):
    email: EmailStr


class ResetPasswordIn(BaseModel):
    token: str = Field(min_length=10, max_length=256)
    new_password: str = Field(min_length=6, max_length=128)


class VerifyEmailIn(BaseModel):
    token: str = Field(min_length=10, max_length=256)


class ProfileUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=100)
    target_role: Optional[str] = Field(default=None, max_length=120)
    location: Optional[str] = Field(default=None, max_length=120)
    experience_level: Optional[str] = Field(default=None, max_length=40)


# ── Resume & Application Kit ─────────────────────────
class TailorRequest(BaseModel):
    job_description: str = Field(min_length=20, max_length=20000)
    title: str = ""
    company: str = ""


class ApplicationKitRequest(BaseModel):
    job_description: str = Field(default="", max_length=20000)
    title: str = Field(default="", max_length=200)
    company: str = Field(default="", max_length=200)
    job_id: Optional[str] = None


# ── Jobs & Tracker ───────────────────────────────────
JobStatus = Literal["shortlisted", "applied", "online_test", "interview", "offer", "rejected"]


class JobAlertIn(BaseModel):
    query: str = Field(min_length=2, max_length=100)
    location: str = Field(min_length=2, max_length=100)
    min_score: int = Field(default=60, ge=20, le=90)


class AppliedJobIn(BaseModel):
    title: Optional[str] = None
    company: Optional[str] = None
    location: Optional[str] = None
    apply_link: Optional[str] = None
    description: Optional[str] = Field(default=None, max_length=20000)
    match_score: Optional[int] = Field(default=None, ge=0, le=100)


class AppliedJobUpdate(BaseModel):
    status: Optional[JobStatus] = None
    notes: Optional[str] = Field(default=None, max_length=2000)
    interview_date: Optional[str] = Field(default=None, pattern=r"^(\d{4}-\d{2}-\d{2})?$")


# ── Classic PrepMate Mock Interview ──────────────────
class StartInterview(BaseModel):
    role: str = Field(min_length=2, max_length=100)
    job_description: str = Field(default="", max_length=10000)
    interview_type: Literal["technical", "hr", "mixed"] = "mixed"
    difficulty: Literal["easy", "medium", "hard"] = "medium"
    num_questions: int = Field(default=5, ge=3, le=10)


class AnswerIn(BaseModel):
    index: int = Field(ge=0)
    answer: str = Field(min_length=1, max_length=5000)


# ── Advanced Career Elevate AI Interview Suite ───────
class GenerateAdvancedQuestionsIn(BaseModel):
    interview_type: str = Field(min_length=2, max_length=50)
    experience_level: str = Field(default="mid", max_length=30)
    industry: str = Field(default="software", max_length=80)
    question_count: int = Field(default=5, ge=1, le=15)


class AnalyzeAdvancedAnswerIn(BaseModel):
    question: dict[str, Any]
    answer: str = Field(min_length=1, max_length=10000)
    question_index: int = Field(default=0, ge=0)
    total_questions: int = Field(default=1, ge=1)


class SessionSummaryIn(BaseModel):
    session: dict[str, Any]


class FollowUpQuestionIn(BaseModel):
    current_question: dict[str, Any]
    answer: str = Field(min_length=1, max_length=10000)
    feedback: dict[str, Any]


class CoachMessageIn(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    history: list[dict[str, str]] = Field(default_factory=list)
    context: Optional[str] = None


# ── Code Execution & Practice Progress ───────────────
class CodeExecuteIn(BaseModel):
    script: str = Field(min_length=1, max_length=50000)
    stdin: str = Field(default="", max_length=10000)
    language: str = Field(min_length=1, max_length=30)
    versionIndex: str = Field(default="0", max_length=10)


class CodeTestCase(BaseModel):
    input: str
    expectedOutput: str


class CodeValidateIn(BaseModel):
    code: str = Field(min_length=1, max_length=50000)
    language: str = Field(min_length=1, max_length=30)
    testCases: list[CodeTestCase] = Field(min_length=1, max_length=10)


class CodingSubmissionIn(BaseModel):
    problem_id: int
    title: str = ""
    language: str
    code: str = Field(max_length=50000)
    passed: int = Field(ge=0)
    total: int = Field(ge=0)
    status: Literal["solved", "attempted"]


class PracticeProgressUpdateIn(BaseModel):
    solved_problems: Optional[list[int]] = None
    mock_test_result: Optional[dict[str, Any]] = None
    category_practice: Optional[dict[str, Any]] = None
    daily_challenge_completed: Optional[str] = None
    completed_guide_days: Optional[dict[str, list[int]]] = None
