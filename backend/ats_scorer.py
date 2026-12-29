"""Deterministic, explainable ATS compatibility scorer.

Produces a transparent 0–100 score broken down by real measurable criteria
(no arbitrary numbers), plus strengths, weaknesses, section checks,
contact info checks, and missing keywords.
"""
import re
from typing import Any

from matching import extract_skills

SECTION_PATTERNS = {
    "Summary / Objective": r"\b(summary|objective|profile|about me)\b",
    "Experience": r"\b(experience|employment|work history|internships?)\b",
    "Education": r"\b(education|academic|degree|b\.?tech|b\.?e\.?|b\.?sc|m\.?sc|mca|bachelor|master|university|college)\b",
    "Skills": r"\b(skills|technologies|technical stack|tech stack|tools)\b",
    "Projects": r"\b(projects?|portfolio|selected work)\b",
}

EMAIL_RE = re.compile(r"[\w.+-]+@[\w-]+\.[\w.-]+")
PHONE_RE = re.compile(r"(?:\+?\d[\d\s\-().]{7,}\d)")
LINK_RE = re.compile(r"(linkedin\.com|github\.com|https?://)", re.I)
METRIC_RE = re.compile(r"\b\d+(?:\.\d+)?%|\b\d+\+|\$\d+|\b\d+\s*(?:users|requests|clients|projects|ms|seconds|x)\b", re.I)
ACTION_VERB_RE = re.compile(
    r"\b(built|developed|designed|implemented|created|launched|led|improved|optimized|automated|reduced|increased|deployed|architected|engineered|managed|delivered|migrated|integrated|tested)\b",
    re.I,
)
STOP_WORDS = {
    "the", "and", "for", "with", "that", "this", "from", "will", "have", "your",
    "you", "our", "are", "not", "all", "can", "into", "about", "more", "such",
    "role", "team", "work", "working", "experience", "years", "year", "strong",
    "good", "ability", "knowledge", "understanding", "skills", "required",
    "preferred", "plus", "must", "using", "based", "within", "across", "other",
    "help", "make", "like", "well", "also", "very", "both", "each", "their",
    "they", "them", "been", "being", "were", "what", "when", "where", "which",
    "while", "who", "should", "would", "could", "company", "candidate", "job",
    "description", "responsibilities", "qualifications", "requirements",
}


def _extract_jd_keywords(job_description: str, limit: int = 20) -> list[str]:
    if not job_description:
        return []
    words = re.findall(r"[A-Za-z][A-Za-z0-9+#.\-]{2,}", job_description)
    freq: dict[str, int] = {}
    display: dict[str, str] = {}
    for w in words:
        key = w.lower().strip(".-")
        if len(key) < 3 or key in STOP_WORDS or key.isdigit():
            continue
        freq[key] = freq.get(key, 0) + 1
        if key not in display:
            display[key] = w.strip(".-")
    ranked = sorted(freq.items(), key=lambda x: (-x[1], -len(x[0])))
    return [display[k] for k, _ in ranked[:limit]]


def compute_ats_analysis(resume_text: str, job_description: str = "") -> dict[str, Any]:
    text = resume_text or ""
    lowered = text.lower()
    word_count = len(text.split())

    resume_skills = sorted(extract_skills(text))
    jd_skills = sorted(extract_skills(job_description)) if job_description else []

    resume_skill_set = set(resume_skills)
    jd_skill_set = set(jd_skills)

    # 1. Skills Match (35 pts)
    if jd_skill_set:
        matched_skills = sorted(resume_skill_set & jd_skill_set)
        missing_skills = sorted(jd_skill_set - resume_skill_set)
        skills_score = round(35 * len(matched_skills) / len(jd_skill_set))
    else:
        matched_skills = resume_skills[:12]
        missing_skills = []
        skills_score = min(35, round(35 * len(resume_skills) / 10))

    # 2. Keyword Match (25 pts)
    jd_keywords = _extract_jd_keywords(job_description, limit=18)
    if jd_keywords:
        matched_kw = [k for k in jd_keywords if k.lower() in lowered]
        missing_kw = [k for k in jd_keywords if k.lower() not in lowered][:12]
        keyword_score = round(25 * len(matched_kw) / len(jd_keywords))
    else:
        matched_kw = []
        missing_kw = []
        keyword_score = 18 if word_count >= 150 else 10

    # 3. Section Completeness (15 pts)
    sections_found = {}
    for name, pattern in SECTION_PATTERNS.items():
        sections_found[name] = bool(re.search(pattern, lowered, re.I))
    sections_score = round(15 * sum(sections_found.values()) / len(SECTION_PATTERNS))

    # 4. Contact Info (10 pts)
    contact = {
        "email": bool(EMAIL_RE.search(text)),
        "phone": bool(PHONE_RE.search(text)),
        "links": bool(LINK_RE.search(text)),
    }
    contact_score = (4 if contact["email"] else 0) + (3 if contact["phone"] else 0) + (3 if contact["links"] else 0)

    # 5. Impact & Action Verbs (10 pts)
    metrics_count = len(METRIC_RE.findall(text))
    verbs_count = len(set(v.lower() for v in ACTION_VERB_RE.findall(text)))
    impact_score = min(5, metrics_count * 2) + min(5, verbs_count)

    # 6. Formatting & Length (5 pts)
    ideal_length = 220 <= word_count <= 950
    has_bullets = bool(re.search(r"(^|\n)\s*[•\-*▪]\s+", text))
    formatting_score = (3 if ideal_length else (1 if word_count >= 100 else 0)) + (2 if has_bullets else 0)

    total_score = max(
        0,
        min(100, skills_score + keyword_score + sections_score + contact_score + impact_score + formatting_score),
    )

    strengths: list[str] = []
    weaknesses: list[str] = []
    suggestions: list[str] = []

    if total_score >= 75:
        strengths.append("Strong overall ATS compatibility and structure.")
    if contact["email"] and contact["phone"]:
        strengths.append("Clear contact details (email and phone detected).")
    if contact["links"]:
        strengths.append("Includes portfolio/GitHub/LinkedIn links.")
    if metrics_count >= 2:
        strengths.append(f"Uses {metrics_count} quantified achievements or metrics.")
    if verbs_count >= 4:
        strengths.append(f"Strong action-oriented phrasing ({verbs_count} distinct action verbs).")
    if ideal_length:
        strengths.append(f"Well-balanced resume length ({word_count} words).")

    for sec, present in sections_found.items():
        if not present:
            weaknesses.append(f"Missing clear '{sec}' section heading.")
            suggestions.append(f"Add a clearly labeled '{sec}' section for ATS parsers.")

    if not contact["email"]:
        weaknesses.append("No email address detected.")
        suggestions.append("Include a professional email address at the top of your resume.")
    if not contact["links"]:
        suggestions.append("Add LinkedIn and GitHub/portfolio URLs to strengthen recruiter credibility.")
    if metrics_count < 2:
        weaknesses.append("Few quantified results detected.")
        suggestions.append("Quantify bullet points with metrics (e.g., '% faster', 'users served', 'time saved').")
    if word_count < 200:
        weaknesses.append(f"Resume text looks short ({word_count} words).")
        suggestions.append("Expand project and experience bullets with tech stack, scope, and outcomes.")
    elif word_count > 1000:
        weaknesses.append(f"Resume may be too long ({word_count} words).")
        suggestions.append("Trim older or repetitive points to keep the resume concise (1–2 pages).")
    if missing_skills:
        suggestions.append(f"If you genuinely have them, include: {', '.join(missing_skills[:6])}.")
    if not has_bullets:
        suggestions.append("Use concise bullet points instead of dense paragraphs for scannability.")

    return {
        "ats_score": total_score,
        "word_count": word_count,
        "breakdown": [
            {"label": "Skills Match", "score": skills_score, "max": 35},
            {"label": "Keyword Match", "score": keyword_score, "max": 25},
            {"label": "Section Structure", "score": sections_score, "max": 15},
            {"label": "Contact Info", "score": contact_score, "max": 10},
            {"label": "Impact & Action Verbs", "score": impact_score, "max": 10},
            {"label": "Length & Formatting", "score": formatting_score, "max": 5},
        ],
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "missing_keywords": missing_kw,
        "sections": sections_found,
        "contact": contact,
        "strengths": strengths[:5],
        "weaknesses": weaknesses[:5],
        "suggestions": suggestions[:6],
        "metrics_count": metrics_count,
        "action_verbs_count": verbs_count,
    }
