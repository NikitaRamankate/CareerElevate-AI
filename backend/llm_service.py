import asyncio
import json
import re
import time

from openai import AsyncOpenAI

from config import GEMINI_API_KEY, GROQ_API_KEY, LLM_CHAIN, OPENROUTER_API_KEY

PROVIDERS = {
    "groq": ("https://api.groq.com/openai/v1", GROQ_API_KEY),
    "openrouter": ("https://openrouter.ai/api/v1", OPENROUTER_API_KEY),
    "gemini": ("https://generativelanguage.googleapis.com/v1beta/openai/", GEMINI_API_KEY),
}

_clients = {
    name: AsyncOpenAI(api_key=key, base_url=url, timeout=45, max_retries=0)
    for name, (url, key) in PROVIDERS.items()
    if key
}

MODELS = [
    (provider, model)
    for provider, model in (
        item.strip().split(":", 1) for item in LLM_CHAIN.split(",") if item.strip()
    )
    if provider in _clients
]

SYSTEM_PROMPT = "You are a helpful, accurate career preparation and interview coaching assistant."

_cooldown_until: dict[tuple[str, str], float] = {}


class LLMUnavailable(Exception):
    pass


async def chat(prompt: str, max_tokens: int = 800, temperature: float = 0.4, parse=None, system_prompt: str = SYSTEM_PROMPT):
    """Try each model in LLM_CHAIN until one returns a usable answer.

    Models that fail are skipped for a short cooldown so users don't wait on
    a provider that is rate-limited. If `parse` is given, a response it
    rejects counts as a failure and the next model is tried.
    """
    if not MODELS:
        raise LLMUnavailable(
            "No AI provider API key is configured. Set GROQ_API_KEY, OPENROUTER_API_KEY, or GEMINI_API_KEY in backend/.env."
        )

    now = time.monotonic()
    fresh = [m for m in MODELS if _cooldown_until.get(m, 0) <= now]
    attempts = fresh + [None] + MODELS

    for attempt in attempts:
        if attempt is None:
            await asyncio.sleep(1.5)
            continue
        provider, model = attempt
        extra_body = {}
        if "gpt-oss" in model:
            extra_body["reasoning_effort"] = "low"
        if provider == "openrouter":
            extra_body["reasoning"] = {"exclude": True}
        try:
            response = await _clients[provider].chat.completions.create(
                model=model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": prompt},
                ],
                temperature=temperature,
                max_tokens=max_tokens,
                extra_body=extra_body or None,
            )
            if not response.choices:
                raise ValueError(f"no choices: {(response.model_extra or {}).get('error')}")
            content = response.choices[0].message.content or ""
            content = content.rsplit("</think>", 1)[-1].strip()
            if not content:
                raise ValueError("empty response")
            return parse(content) if parse else content
        except Exception as e:
            rate_limited = getattr(e, "status_code", None) == 429
            _cooldown_until[(provider, model)] = time.monotonic() + (60 if rate_limited else 20)
            print(f"LLM {provider}:{model} failed: {type(e).__name__}: {e}")

    raise LLMUnavailable("All AI models are busy")


def _strip_fences(text: str) -> str:
    cleaned = text.strip()
    cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
    cleaned = re.sub(r"\s*```$", "", cleaned)
    return cleaned.strip()


def parse_json_object(text: str) -> dict:
    cleaned = _strip_fences(text)
    match = re.search(r"\{.*\}", cleaned, re.S)
    if not match:
        raise ValueError("no JSON object in response")
    return json.loads(match.group(0))


def parse_json_array(text: str) -> list:
    cleaned = _strip_fences(text)
    match = re.search(r"\[.*\]", cleaned, re.S)
    if not match:
        raise ValueError("no JSON array in response")
    return json.loads(match.group(0))


# ── PrepMate AI: Preparation Guide ───────────────────
def _parse_guide(text: str) -> str:
    heading = re.search(r"^### ", text, re.M)
    if not heading:
        raise ValueError("guide has no section headings")
    return text[heading.start():]


async def generate_preparation_guide(resume_text: str, job_description: str):
    resume_text = resume_text[:6000]
    job_description = job_description[:3000]

    prompt = f"""
You are an AI placement preparation assistant.

Analyze the resume and job description.

Resume:
{resume_text}

Job Description:
{job_description}

Give output in this format, and start every section heading with "### " (for example "### 1. Candidate Summary"):

1. Candidate Summary
2. Skills Found in Resume
3. Skills Required in Job Description
4. Skill Gaps
5. Topics to Prepare
6. Technical Interview Questions
7. HR Interview Questions
8. 7-Day Preparation Plan
9. Best Learning Resources

For section 9, follow this EXACT format:

After comparing the most recommended interview resources, provide ONE best learning resource for each day.

Format:

Day 1 – <Topic>
Best Resource: <Video Title>
Link: <Official YouTube URL>

Why?
<One or two lines>

Day 2 – <Topic>
Best Resource: <Video Title>
Link: <Official YouTube URL>

Why?
<One or two lines>

...

Day 7 – <Topic>
Best Resource: <Video Title>
Link: <Official YouTube URL>

Why?
<One or two lines>

Finally provide a section called "Bonus Resources"

Include only the best official resources such as:
- NeetCode
- take U forward (Striver)
- freeCodeCamp
- Programming with Mosh
- Bro Code
- Codevolution
- Web Dev Simplified
- Linda Raynier
- GeeksforGeeks
- React Official Documentation
- FastAPI Documentation
- MongoDB Documentation
- MDN Web Docs

IMPORTANT:
- Give only ONE best resource for each topic.
- Prefer official YouTube links.
- Do NOT generate fake or broken URLs.
- Keep the answer concise and interview-focused.
"""
    return await chat(prompt, max_tokens=2200, parse=_parse_guide)


# ── PrepMate AI: Resume Tailoring (ATS) ──────────────
def _parse_tailoring(text: str) -> dict:
    data = parse_json_object(text)
    return {
        "match_summary": str(data.get("match_summary", "")),
        "missing_keywords": [str(k) for k in data.get("missing_keywords", [])][:12],
        "improved_summary": str(data.get("improved_summary", "")),
        "bullet_rewrites": [
            {"original": str(b.get("original", "")), "improved": str(b.get("improved", ""))}
            for b in data.get("bullet_rewrites", [])
            if isinstance(b, dict) and b.get("improved")
        ][:5],
        "tips": [str(t) for t in data.get("tips", [])][:4],
    }


async def tailor_resume(resume_text: str, job_description: str, title: str = "", company: str = ""):
    prompt = f"""
Tailor this candidate's resume for the job below so it passes ATS keyword screening.

Job: {title} at {company}
Job Description:
{job_description[:3000]}

Resume:
{resume_text[:5000]}

Rules:
- Never invent experience, employers, degrees or skills the candidate does not have.
- Reuse the job's exact keywords only where the resume truthfully supports them.
- Rewrite at most 5 of the weakest resume bullets using action verbs and measurable impact.

Return ONLY valid JSON, no markdown, in this shape:
{{
  "match_summary": "2 sentences on how well the candidate fits",
  "missing_keywords": ["important job keywords missing from the resume"],
  "improved_summary": "a 3-line professional summary tailored to this job",
  "bullet_rewrites": [{{"original": "bullet from resume", "improved": "rewritten bullet"}}],
  "tips": ["short actionable tips"]
}}
"""
    return await chat(prompt, max_tokens=1400, temperature=0.3, parse=_parse_tailoring)


# ── PrepMate AI: Application Kit ─────────────────────
KIT_QUESTIONS = [
    "Why do you want to join {company}?",
    "Why are you a good fit for this role?",
    "Tell us about a project you are proud of.",
    "What are your key strengths?",
]


def _parse_kit(text: str) -> dict:
    data = parse_json_object(text)
    kit = {
        "cover_letter": str(data.get("cover_letter", "")).strip(),
        "recruiter_message": str(data.get("recruiter_message", "")).strip(),
        "answers": [
            {"question": str(a["question"]), "answer": str(a.get("answer", "")).strip()}
            for a in data.get("answers", [])
            if isinstance(a, dict) and a.get("question") and a.get("answer")
        ][:6],
    }
    if not kit["cover_letter"] or not kit["answers"]:
        raise ValueError("incomplete application kit")
    return kit


async def generate_application_kit(resume_text: str, job_description: str, title: str, company: str):
    company = company or "the company"
    questions = "\n".join(f"- {q.format(company=company)}" for q in KIT_QUESTIONS)
    prompt = f"""
Write a job application kit for this candidate, applying to "{title or 'this role'}" at {company}.

Job Description:
{job_description[:3000] or "Not provided"}

Resume:
{resume_text[:5000]}

Rules:
- Use only facts from the resume. Never invent experience, employers, numbers or skills,
  and never state years of experience unless the resume states them.
- Write in first person, plain and confident, no clichés like "I am writing to express my interest".
- Cover letter: 150-220 words, 3 short paragraphs, no address block, no placeholders in brackets.
- Recruiter message: under 80 words, suitable for LinkedIn or email, ends with a clear ask.
- Answer each of these application questions in 60-110 words:
{questions}

Return ONLY valid JSON, no markdown:
{{
  "cover_letter": "...",
  "recruiter_message": "...",
  "answers": [{{"question": "...", "answer": "..."}}]
}}
"""
    return await chat(prompt, max_tokens=1600, temperature=0.5, parse=_parse_kit)


# ── PrepMate AI: Classic Mock Interviews ─────────────
def _questions_parser(count: int):
    def parse(text: str) -> list[dict]:
        questions = [
            {
                "question": str(q["question"]).strip(),
                "type": str(q.get("type", "technical")).lower(),
                "topic": str(q.get("topic", "")),
            }
            for q in parse_json_object(text).get("questions", [])
            if isinstance(q, dict) and q.get("question")
        ]
        if len(questions) < min(3, count):
            raise ValueError("too few questions")
        return questions[:count]

    return parse


async def generate_interview_questions(
    role: str, job_description: str, resume_text: str, interview_type: str, difficulty: str, count: int
):
    type_rule = {
        "technical": "All questions must be technical.",
        "hr": "All questions must be HR/behavioural.",
        "mixed": "Make about 70% technical and 30% HR/behavioural questions.",
    }[interview_type]

    prompt = f"""
Create {count} realistic {difficulty}-level interview questions for a "{role}" candidate.
{type_rule}
Ask one clear question at a time, the way a real interviewer would. Personalise some
questions to the candidate's projects and skills when a resume is provided.

Job Description:
{job_description[:2000] or "Not provided"}

Candidate Resume:
{resume_text[:3000] or "Not provided"}

Return ONLY valid JSON, no markdown:
{{"questions": [{{"question": "...", "type": "technical or hr", "topic": "short topic"}}]}}
"""
    return await chat(prompt, max_tokens=900, temperature=0.6, parse=_questions_parser(count))


def _parse_evaluation(text: str) -> dict:
    data = parse_json_object(text)
    return {
        "score": max(0, min(10, int(round(float(data.get("score", 0)))))),
        "feedback": str(data.get("feedback", "")),
        "strengths": [str(s) for s in data.get("strengths", [])][:4],
        "improvements": [str(s) for s in data.get("improvements", [])][:4],
        "ideal_answer": str(data.get("ideal_answer", "")),
    }


async def evaluate_answer(role: str, question: str, answer: str):
    prompt = f"""
You are a strict but encouraging interviewer for a "{role}" position.

Question: {question}

Candidate's answer: {answer[:4000]}

Score the answer from 0 to 10 for correctness, depth, clarity and structure.
An empty, off-topic or "I don't know" answer scores 0-2.

Return ONLY valid JSON, no markdown:
{{
  "score": 7,
  "feedback": "2-3 sentence overall feedback",
  "strengths": ["what was good"],
  "improvements": ["what was missing or wrong"],
  "ideal_answer": "a concise model answer (max 120 words)"
}}
"""
    return await chat(prompt, max_tokens=900, temperature=0.2, parse=_parse_evaluation)


# ── Career Elevate: Advanced Multi-Mode AI Interviews ─
async def generate_advanced_interview_questions(
    interview_type: str,
    experience_level: str,
    industry: str,
    question_count: int,
    resume_text: str = "",
) -> list[dict]:
    now_ts = int(time.time() * 1000)
    resume_hint = f"\nCandidate Resume Context (optional personalisation):\n{resume_text[:1500]}" if resume_text else ""

    prompt = f"""
Generate {question_count} UNIQUE and realistic interview questions for a {experience_level}-level {interview_type} interview in the {industry} industry.
Session seed: {now_ts}
{resume_hint}

Requirements:
- Title: concise (max 8 words).
- Description: clear and direct (max 2-3 sentences). For code-review questions, include the code snippet in description.
- Difficulty: "easy", "medium", or "hard" appropriate for {experience_level}.
- For coding questions: include starterCode and 2-3 testCases (input, expectedOutput, description).
- For debugging questions: include buggyCode and expectedBehavior.
- Hints: up to 2 short actionable hints.

Return ONLY a valid JSON array with no markdown or code fences:
[
  {{
    "title": "Short title",
    "description": "Clear prompt",
    "difficulty": "medium",
    "starterCode": "optional code string",
    "testCases": [{{"input": "...", "expectedOutput": "...", "description": "..."}}],
    "hints": ["hint 1", "hint 2"],
    "buggyCode": "optional buggy code",
    "expectedBehavior": "optional expected behavior"
  }}
]
"""

    def parse(text: str) -> list[dict]:
        items = parse_json_array(text)
        result = []
        for idx, q in enumerate(items[:question_count]):
            if not isinstance(q, dict) or not q.get("title"):
                continue
            result.append({
                "id": f"q_{now_ts}_{idx}",
                "title": str(q.get("title", f"Question {idx + 1}")),
                "description": str(q.get("description", "")),
                "type": interview_type,
                "difficulty": q.get("difficulty", "medium") if q.get("difficulty") in ("easy", "medium", "hard") else "medium",
                "industry": industry,
                "experienceLevel": experience_level,
                "starterCode": q.get("starterCode"),
                "testCases": q.get("testCases") if isinstance(q.get("testCases"), list) else [],
                "hints": [str(h) for h in q.get("hints", [])][:3] if isinstance(q.get("hints"), list) else [],
                "buggyCode": q.get("buggyCode"),
                "expectedBehavior": q.get("expectedBehavior"),
            })
        if not result:
            raise ValueError("no valid questions generated")
        return result

    return await chat(prompt, max_tokens=2200, temperature=0.7, parse=parse)


async def analyze_advanced_answer(question: dict, answer: str) -> dict:
    trimmed = answer.strip()
    if len(trimmed) < 10 or re.fullmatch(r"(test|hello|hi|yes|no|ok|good|bad)", trimmed, re.I):
        return {
            "score": 10,
            "feedback": "Answer appears too brief or off-topic. Please provide a detailed response addressing the question.",
            "strengths": [],
            "improvements": ["Provide a meaningful, structured answer", "Directly address the prompt"],
            "suggestions": ["Break down your reasoning step by step", "Include concrete examples"],
            "technicalAccuracy": 1,
            "communicationClarity": 1,
            "problemSolvingApproach": 1,
        }

    prompt = f"""
Analyze this interview answer with STRICT, fair scoring.

Question: {question.get('title', '')}
Description: {question.get('description', '')}
Type: {question.get('type', 'technical')}
Difficulty: {question.get('difficulty', 'medium')}
Industry: {question.get('industry', 'software')}
Experience Level: {question.get('experienceLevel', 'mid')}

Candidate Answer: {trimmed[:6000]}

Return ONLY a valid JSON object (no markdown):
{{
  "score": number (1-100),
  "feedback": "concise 2-3 sentence assessment",
  "strengths": ["strength 1", "strength 2"],
  "improvements": ["improvement 1", "improvement 2"],
  "suggestions": ["actionable suggestion 1", "actionable suggestion 2"],
  "technicalAccuracy": number (1-10),
  "communicationClarity": number (1-10),
  "problemSolvingApproach": number (1-10)
}}
"""

    def parse(text: str) -> dict:
        data = parse_json_object(text)
        return {
            "score": max(1, min(100, int(round(float(data.get("score", 50)))))),
            "feedback": str(data.get("feedback", ""))[:400],
            "strengths": [str(s) for s in data.get("strengths", [])][:4],
            "improvements": [str(s) for s in data.get("improvements", [])][:4],
            "suggestions": [str(s) for s in data.get("suggestions", [])][:4],
            "technicalAccuracy": max(1, min(10, int(round(float(data.get("technicalAccuracy", 5)))))),
            "communicationClarity": max(1, min(10, int(round(float(data.get("communicationClarity", 5)))))),
            "problemSolvingApproach": max(1, min(10, int(round(float(data.get("problemSolvingApproach", 5)))))),
        }

    return await chat(prompt, max_tokens=1000, temperature=0.2, parse=parse)


async def generate_session_summary(session: dict) -> str:
    questions = session.get("questions", [])
    answers = session.get("answers", [])
    feedback = session.get("feedback", [])

    qa_lines = "\n".join(
        f"Q{i + 1}: {q.get('title', '')}\nAnswer: {(answers[i] if i < len(answers) else 'No answer')[:500]}\nScore: {(feedback[i].get('score', 0) if i < len(feedback) and isinstance(feedback[i], dict) else 0)}/100"
        for i, q in enumerate(questions)
    )

    prompt = f"""
Generate a clear, constructive interview session summary (no markdown headings or bold asterisks).

Session Type: {session.get('type', 'technical')}
Experience Level: {session.get('experienceLevel', 'mid')}
Industry: {session.get('industry', 'software')}
Total Score: {session.get('totalScore', 0)}/100

Performance:
{qa_lines}

Cover:
1. Overall performance assessment
2. Key strengths demonstrated
3. Areas needing improvement
4. Actionable next steps for skill development
"""
    text = await chat(prompt, max_tokens=1000, temperature=0.4)
    cleaned = re.sub(r"^#+\s*", "", text.strip(), flags=re.M)
    cleaned = re.sub(r"\*\*(.*?)\*\*", r"\1", cleaned)
    return cleaned


async def generate_follow_up_question(current_question: dict, answer: str, feedback: dict) -> dict | None:
    prompt = f"""
Based on this candidate's answer and feedback, generate one relevant follow-up interview question.

Original Question: {current_question.get('title', '')}
Candidate Answer: {answer[:2000]}
Score: {feedback.get('score', 0)}/100
Areas to improve: {', '.join(feedback.get('improvements', []))}

Return ONLY valid JSON for the question object, or the literal string null if no follow-up is needed:
{{
  "title": "Short title",
  "description": "Concise follow-up question",
  "difficulty": "medium",
  "type": "{current_question.get('type', 'technical')}",
  "hints": ["hint"]
}}
"""

    def parse(text: str):
        if text.strip().lower() == "null":
            return None
        return parse_json_object(text)

    try:
        return await chat(prompt, max_tokens=500, temperature=0.5, parse=parse)
    except Exception:
        return None


async def validate_code_with_ai(code: str, language: str, test_cases: list[dict]) -> dict:
    tc_text = "\n".join(
        f"{i + 1}. Input: {tc['input']} | Expected Output: {tc['expectedOutput']}"
        for i, tc in enumerate(test_cases)
    )
    prompt = f"""
Carefully trace this {language} code against each test case mentally and report whether it passes.

Code:
```{language}
{code[:8000]}
```

Test Cases:
{tc_text}

Return ONLY valid JSON (no markdown):
{{
  "passed": number,
  "total": {len(test_cases)},
  "results": [
    {{
      "testCase": 1,
      "passed": true,
      "actualOutput": "output string",
      "reason": "brief explanation"
    }}
  ]
}}
"""

    def parse(text: str) -> dict:
        data = parse_json_object(text)
        return {
            "passed": int(data.get("passed", 0)),
            "total": len(test_cases),
            "results": data.get("results", []),
        }

    return await chat(prompt, max_tokens=1000, temperature=0.1, parse=parse)


async def coach_reply(message: str, history: list[dict] | None = None, context: str | None = None) -> str:
    convo = ""
    if history:
        recent = history[-6:]
        convo = "\n".join(
            f"{'User' if m.get('role') == 'user' else 'Coach'}: {m.get('content', '')[:600]}"
            for m in recent
        )
    ctx_block = f"\nCandidate context:\n{context[:1200]}" if context else ""
    prompt = f"""
You are an expert AI Career & Interview Coach. Give concise, practical, encouraging advice tailored to software & placement interviews.{ctx_block}

{f'Recent conversation:\n{convo}\n' if convo else ''}
User: {message[:2500]}

Respond clearly with actionable steps, examples, or frameworks (like STAR for behavioral questions). Keep it under 220 words.
"""
    return await chat(prompt, max_tokens=700, temperature=0.5)
