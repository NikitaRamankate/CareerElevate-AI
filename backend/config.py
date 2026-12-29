import os

from dotenv import load_dotenv

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY") or "mysecretkey"
if SECRET_KEY == "mysecretkey":
    print("WARNING: SECRET_KEY is not set, using an insecure default")

# AI providers (at least one required for AI features)
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

# Job search (JSearch via RapidAPI)
RAPIDAPI_KEY = os.getenv("RAPIDAPI_KEY")

# Code execution (JDoodle - server-side so credentials are never exposed to the browser)
JDOODLE_CLIENT_ID = os.getenv("JDOODLE_CLIENT_ID")
JDOODLE_CLIENT_SECRET = os.getenv("JDOODLE_CLIENT_SECRET")

# Comma-separated "provider:model" list, tried in order until one answers.
# Providers without an API key are skipped.
LLM_CHAIN = os.getenv(
    "LLM_CHAIN",
    "groq:openai/gpt-oss-120b,"
    "gemini:gemini-3.5-flash-lite,"
    "openrouter:google/gemma-4-31b-it:free,"
    "groq:qwen/qwen3.8-27b,"
    "gemini:gemini-3.5-flash,"
    "openrouter:google/gemma-4-26b-a4b-it:free,"
    "openrouter:nvidia/nemotron-3-ultra-550b-a55b:free,"
    "groq:openai/gpt-oss-20b",
)

AI_DAILY_LIMIT = int(os.getenv("AI_DAILY_LIMIT", "40"))

# Email alerts & reminders (Brevo)
BREVO_API_KEY = os.getenv("BREVO_API_KEY")
BREVO_SENDER_EMAIL = os.getenv("BREVO_SENDER_EMAIL")

FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")

# Comma-separated allowed CORS origins
CORS_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://localhost:5174,http://localhost:3000,http://127.0.0.1:5173",
    ).split(",")
    if origin.strip()
]
