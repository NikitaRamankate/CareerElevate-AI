import html
import re
from typing import Any

import httpx

from config import RAPIDAPI_KEY

_client = httpx.AsyncClient(timeout=20, follow_redirects=True)

TAG_RE = re.compile(r"<[^>]+>")
WS_RE = re.compile(r"\s+")

INDIA_LOCATIONS = {
    "india", "bangalore", "bengaluru", "mumbai", "pune", "hyderabad",
    "delhi", "new delhi", "ncr", "noida", "gurgaon", "gurugram",
    "chennai", "kolkata", "ahmedabad", "jaipur", "kochi", "indore",
}

ROLE_SYNONYMS = {
    "mern": ["react", "node", "javascript", "full stack", "fullstack", "mongodb", "express"],
    "mean": ["angular", "node", "javascript", "full stack", "fullstack", "mongodb"],
    "frontend": ["front end", "front-end", "react", "vue", "angular", "ui", "javascript", "typescript"],
    "backend": ["back end", "back-end", "api", "node", "python", "java", "go", "django", "fastapi"],
    "fullstack": ["full stack", "full-stack", "frontend", "backend", "software engineer"],
    "developer": ["engineer", "dev", "programmer"],
    "software": ["developer", "engineer", "swe"],
    "analyst": ["data", "analytics", "bi", "sql"],
}


def normalize_location(location: str) -> str:
    location = location.strip()
    corrections = {
        "banglore": "Bangalore",
        "banglaore": "Bangalore",
        "bengalore": "Bangalore",
        "bengaluru": "Bangalore",
        "gurgoan": "Gurgaon",
    }
    return corrections.get(location.lower(), location)


def clean_html(text: str | None) -> str:
    if not text:
        return ""
    unescaped = html.unescape(text)
    plain = TAG_RE.sub(" ", unescaped)
    return WS_RE.sub(" ", plain).strip()


def _is_india_query(location: str) -> bool:
    loc = location.lower().strip()
    return any(city in loc for city in INDIA_LOCATIONS)


def _expand_terms(query: str) -> list[str]:
    raw_tokens = [t for t in re.split(r"[^a-z0-9+#]+", query.lower()) if len(t) >= 2]
    stop = {"the", "and", "for", "with", "job", "jobs", "in", "at", "role", "developer", "engineer"}
    core = [t for t in raw_tokens if t not in stop] or raw_tokens
    expanded = list(dict.fromkeys(core))
    for t in list(core):
        for syn in ROLE_SYNONYMS.get(t, []):
            if syn not in expanded:
                expanded.append(syn)
    return expanded


def _relevance_score(job: dict[str, Any], core_tokens: list[str], expanded: list[str], location: str) -> int:
    title = (job.get("title") or "").lower()
    desc = (job.get("description") or "").lower()
    loc_text = (job.get("location") or "").lower()
    score = 0

    for tok in core_tokens:
        if tok in title:
            score += 6
        elif tok in desc:
            score += 2
    for syn in expanded:
        if syn in title:
            score += 3
        elif syn in desc:
            score += 1

    target_loc = location.lower().strip()
    if target_loc == "remote":
        if "remote" in loc_text or "remote" in title:
            score += 3
    elif target_loc and (target_loc in loc_text or target_loc in desc):
        score += 4

    return score


async def _fetch_jsearch(query: str, location: str) -> tuple[list[dict], str | None]:
    if not RAPIDAPI_KEY:
        return [], "RAPIDAPI_KEY is not configured in backend/.env."

    norm_loc = normalize_location(location)
    headers = {
        "X-RapidAPI-Key": RAPIDAPI_KEY,
        "X-RapidAPI-Host": "jsearch.p.rapidapi.com",
    }
    params = {
        "query": f"{query} in {norm_loc}" if norm_loc else query,
        "page": "1",
        "num_pages": "1",
        "language": "en",
    }
    if _is_india_query(norm_loc):
        params["country"] = "in"

    try:
        response = await _client.get("https://jsearch.p.rapidapi.com/search", headers=headers, params=params)
    except httpx.HTTPError as e:
        print("Job search request failed:", e)
        return [], f"JSearch request failed ({type(e).__name__})."

    if response.status_code == 403:
        msg = response.text[:200]
        print("Job search failed: 403", msg)
        if "not subscribed" in msg.lower():
            return [], "Your RapidAPI key is not subscribed to JSearch yet. Open JSearch on RapidAPI and subscribe to the Basic (Free) plan for full India & global listings."
        return [], "JSearch rejected the RapidAPI key (403 Forbidden)."

    if response.status_code == 429:
        print("Job search failed: 429 rate limit")
        return [], "RapidAPI JSearch rate limit reached."

    if response.status_code != 200:
        print("Job search failed:", response.status_code, response.text[:300])
        return [], f"JSearch returned HTTP {response.status_code}."

    jobs = []
    for job in response.json().get("data", []):
        apply_link = job.get("job_apply_link")
        if not apply_link and job.get("apply_options"):
            apply_link = job["apply_options"][0].get("apply_link")

        jobs.append({
            "id": job.get("job_id"),
            "title": job.get("job_title"),
            "company": job.get("employer_name"),
            "location": job.get("job_location") or ("Remote" if job.get("job_is_remote") else ""),
            "type": job.get("job_employment_type"),
            "description": clean_html(job.get("job_description")),
            "apply_link": apply_link,
            "postedAt": job.get("job_posted_at_datetime_utc"),
            "source_board": "JSearch",
        })

    return jobs, None


async def _fetch_remotive(query: str) -> list[dict]:
    try:
        resp = await _client.get(
            "https://remotive.com/api/remote-jobs",
            params={"search": query, "limit": 20},
        )
        if resp.status_code != 200:
            return []
        items = []
        for j in resp.json().get("jobs", []):
            items.append({
                "id": f"remotive-{j.get('id')}",
                "title": j.get("title"),
                "company": j.get("company_name"),
                "location": j.get("candidate_required_location") or "Remote",
                "type": (j.get("job_type") or "FULL_TIME").replace("_", " ").title(),
                "description": clean_html(j.get("description")),
                "apply_link": j.get("url"),
                "postedAt": j.get("publication_date"),
                "source_board": "Remotive",
            })
        return items
    except Exception as e:
        print("Remotive fallback failed:", e)
        return []


async def _fetch_arbeitnow() -> list[dict]:
    try:
        resp = await _client.get("https://www.arbeitnow.com/api/job-board-api")
        if resp.status_code != 200:
            return []
        items = []
        for j in resp.json().get("data", []):
            loc = j.get("location") or ("Remote" if j.get("remote") else "")
            if j.get("remote") and "remote" not in loc.lower():
                loc = f"{loc} (Remote)".strip()
            job_types = j.get("job_types") or []
            items.append({
                "id": f"arbeitnow-{j.get('slug')}",
                "title": j.get("title"),
                "company": j.get("company_name"),
                "location": loc or "Remote",
                "type": job_types[0] if job_types else "Full Time",
                "description": clean_html(j.get("description")),
                "apply_link": j.get("url"),
                "postedAt": str(j.get("created_at") or ""),
                "source_board": "Arbeitnow",
            })
        return items
    except Exception as e:
        print("Arbeitnow fallback failed:", e)
        return []


async def _fetch_public_fallback(query: str, location: str) -> list[dict]:
    remotive_jobs, arbeitnow_jobs = await _fetch_remotive(query), await _fetch_arbeitnow()
    combined = remotive_jobs + arbeitnow_jobs

    core_tokens = [t for t in re.split(r"[^a-z0-9+#]+", query.lower()) if len(t) >= 2]
    expanded = _expand_terms(query)

    seen = set()
    scored = []
    for job in combined:
        key = ((job.get("title") or "").lower().strip(), (job.get("company") or "").lower().strip())
        if not key[0] or key in seen:
            continue
        seen.add(key)
        rel = _relevance_score(job, core_tokens, expanded, location)
        scored.append((rel, job))

    scored.sort(key=lambda x: x[0], reverse=True)
    # Prefer jobs with positive keyword relevance; if query is super broad, return top entries anyway
    relevant = [j for rel, j in scored if rel > 0]
    return (relevant if len(relevant) >= 4 else [j for _, j in scored])[:24]


async def search_jobs_smart(query: str = "software developer", location: str = "India") -> dict[str, Any]:
    """Try RapidAPI JSearch first; if unavailable or unsubscribed, transparently fall back
    to free public live job boards (Remotive + Arbeitnow) so /jobs always works."""
    jsearch_jobs, jsearch_error = await _fetch_jsearch(query, location)
    if jsearch_jobs:
        return {"jobs": jsearch_jobs, "source": "jsearch", "warning": None}

    fallback_jobs = await _fetch_public_fallback(query, location)
    if fallback_jobs:
        return {
            "jobs": fallback_jobs,
            "source": "public_fallback",
            "warning": (
                f"{jsearch_error} Showing live jobs from public boards (Remotive & Arbeitnow) instead."
                if jsearch_error
                else "Showing live jobs from public boards (Remotive & Arbeitnow)."
            ),
        }

    return {"jobs": [], "source": "none", "warning": jsearch_error}


async def fetch_jobs(query: str = "software developer", location: str = "India") -> list[dict]:
    """Backwards-compatible helper used by job_alerts.py."""
    result = await search_jobs_smart(query, location)
    return result["jobs"]
