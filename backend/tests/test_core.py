"""Automated backend unit & integration tests (zero external mutations)."""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from ats_scorer import compute_ats_analysis
from auth import create_token, decode_token, hash_password, verify_password
from jobs import clean_html, normalize_location
from matching import extract_skills, match_score
from pdf_reader import extract_resume_text
import io
import zipfile


class TestCareerElevateCore(unittest.TestCase):
    def test_password_hashing_and_jwt(self):
        hashed = hash_password("StrongPass123!")
        self.assertTrue(verify_password("StrongPass123!", hashed))
        self.assertFalse(verify_password("WrongPass!", hashed))

        token = create_token({"user_id": "abc123", "email": "test@example.com"})
        decoded = decode_token(token)
        self.assertIsNotNone(decoded)
        self.assertEqual(decoded["user_id"], "abc123")
        self.assertIsNone(decode_token("invalid.token.value"))

    def test_skill_extraction_and_matching(self):
        resume = "Built MERN stack apps with React, Node.js, TypeScript, Docker, and PostgreSQL."
        skills = extract_skills(resume)
        for expected in ("MongoDB", "Express.js", "React", "Node.js", "TypeScript", "Docker", "PostgreSQL"):
            self.assertIn(expected, skills)

        score = match_score(skills, "Looking for React, Node.js, and Kubernetes experience.")
        self.assertIsNotNone(score)
        self.assertEqual(score["score"], 67)
        self.assertIn("Kubernetes", score["missing"])

    def test_ats_scorer_explainable_breakdown(self):
        sample_resume = """
        Alex Rivera
        alex@example.com | +91 9876543210 | https://github.com/alex

        Summary
        Full-stack developer experienced in building scalable web applications.

        Skills
        React, TypeScript, FastAPI, MongoDB, Docker, Git

        Experience
        Software Engineer Intern
        - Built REST APIs with FastAPI serving 5000+ users, improving latency by 40%.
        - Automated CI/CD pipelines reducing deployment time by 60%.

        Projects
        - Developed CareerElevate AI using React and MongoDB.

        Education
        B.Tech in Computer Science, 2026
        """
        jd = "Hiring a Full Stack Engineer skilled in React, TypeScript, FastAPI, MongoDB, AWS, and Kubernetes."
        result = compute_ats_analysis(sample_resume, jd)
        self.assertGreaterEqual(result["ats_score"], 60)
        self.assertLessEqual(result["ats_score"], 100)
        self.assertEqual(len(result["breakdown"]), 6)
        self.assertEqual(sum(b["max"] for b in result["breakdown"]), 100)
        self.assertIn("AWS", result["missing_skills"])
        self.assertIn("Kubernetes", result["missing_skills"])
        self.assertTrue(result["contact"]["email"])
        self.assertTrue(result["contact"]["links"])

    def test_docx_extraction(self):
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w") as zf:
            zf.writestr(
                "word/document.xml",
                '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
                "<w:body><w:p><w:r><w:t>Hello Python Resume</w:t></w:r></w:p></w:body></w:document>",
            )
        extracted = extract_resume_text(buf.getvalue(), "resume.docx")
        self.assertIn("Hello Python Resume", extracted)

    def test_jobs_helpers(self):
        self.assertEqual(normalize_location("bengaluru"), "Bangalore")
        self.assertEqual(clean_html("<p>Build <b>React</b> &amp; APIs</p>"), "Build React & APIs")


if __name__ == "__main__":
    unittest.main()
