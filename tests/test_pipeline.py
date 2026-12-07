"""
Automated Verification Suite for Smart Resume Intelligence.
Covers PDF/scanned-PDF handling, required vs. preferred JD skill weighting,
ML role classification, TF-IDF explainability, and FastAPI + SQLite CRUD.
"""

import io
import sys
import unittest
from pathlib import Path

from pypdf import PdfWriter
from fastapi.testclient import TestClient

ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR / "ml" / "src"))
sys.path.insert(0, str(ROOT_DIR / "backend"))

from matcher import ResumeIntelligenceEngine  # noqa: E402
from parser import (  # noqa: E402
    extract_education_degrees,
    extract_experience_years,
    extract_jd_skill_tiers,
    extract_text_from_docx,
    extract_text_from_pdf,
)
from app.main import app  # noqa: E402


class TestSmartResumeIntelligence(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.engine = ResumeIntelligenceEngine()

    def test_required_vs_preferred_jd_skills(self) -> None:
        jd = """
        Required Skills:
        - Python, SQL, FastAPI
        Nice to have:
        - Docker, Kubernetes
        """
        tiers = extract_jd_skill_tiers(jd)
        self.assertEqual(tiers["required_skills"], ["fastapi", "python", "sql"])
        self.assertEqual(tiers["preferred_skills"], ["docker", "kubernetes"])

        resume = "Skills: Python, SQL, FastAPI. Experience building REST APIs."
        report = self.engine.analyze(resume, jd)
        self.assertEqual(report["missing_required_skills"], [])
        self.assertEqual(report["missing_preferred_skills"], ["docker", "kubernetes"])
        # Weight: 3 required matched (3.0) / (3.0 + 2*0.5 = 4.0) = 75.0%
        self.assertEqual(report["skill_match_score"], 75.0)
        self.assertGreater(len(report["top_matching_keywords"]), 0)

    def test_mern_role_prediction(self) -> None:
        resume = (
            "MERN Stack Developer with React, Node.js, Express.js, MongoDB, "
            "Tailwind CSS, JavaScript, REST API, Git."
        )
        jd = "Hiring MERN Developer with React, Node.js, MongoDB, and Express.js."
        report = self.engine.analyze(resume, jd)
        self.assertEqual(report["predicted_roles"][0]["category"], "MERN Developer")
        self.assertGreaterEqual(report["cosine_similarity_score"], 0.0)
        self.assertLessEqual(report["cosine_similarity_score"], 100.0)
        self.assertIn("semantic_similarity_score", report)
        self.assertGreaterEqual(report["semantic_similarity_score"], 0.0)
        self.assertLessEqual(report["semantic_similarity_score"], 100.0)

    def test_experience_and_education_eligibility(self) -> None:
        self.assertEqual(extract_experience_years("3+ years experience in Python"), 3.0)
        self.assertIn(
            "Bachelor's (B.Tech/B.E/B.S/BCA)",
            extract_education_degrees("Education: B.Tech in Computer Science"),
        )
        report = self.engine.analyze(
            "2 years experience in Python, SQL. B.Tech Computer Science.",
            "Looking for Python Developer with 4+ years experience and B.Tech.",
        )
        self.assertFalse(report["eligibility"]["experience_met"])
        self.assertEqual(report["eligibility"]["resume_years"], 2.0)
        self.assertEqual(report["eligibility"]["jd_min_years"], 4.0)

    def test_shortlist_verdict_and_action_plan(self) -> None:
        resume = (
            "Summary: Motivated developer looking for great opportunities.\n"
            "Skills: Python, SQL\n"
            "Experience:\n"
            "- Built Python and SQL data pipelines for internal reporting.\n"
            "- Hardworking team player who collaborated across departments."
        )
        jd = "Required Skills: Python, SQL, Docker, AWS, Kubernetes. Must have 2+ years experience."
        report = self.engine.analyze(resume, jd)
        verdict = report["shortlist_verdict"]
        self.assertIn(verdict["tier"], ("Low", "Borderline", "Competitive", "Strong Fit"))
        self.assertGreater(verdict["potential_score_pct"], report["overall_match_score"])
        self.assertGreater(len(report["action_plan"]), 0)
        self.assertIn("strongest_lines", report["sentence_audit"])

    def test_model_lab_and_multi_jd_endpoints(self) -> None:
        with TestClient(app) as client:
            lab_res = client.get("/api/model-lab")
            self.assertEqual(lab_res.status_code, 200)
            lab = lab_res.json()
            self.assertIn("model_comparison", lab)
            self.assertIn("learning_curve", lab)
            self.assertIn("role_keywords", lab)

            jds = [
                {"title": "MERN Role", "text": "Looking for React, Node.js, MongoDB, Express developer."},
                {"title": "Java Role", "text": "Looking for Java, Spring Boot, Hibernate, Microservices developer."},
            ]
            multi_res = client.post(
                "/api/analyze/multi-jd",
                data={
                    "resume_text": "MERN Developer skilled in React, Node.js, Express, MongoDB, Tailwind CSS.",
                    "job_descriptions_json": __import__("json").dumps(jds),
                },
            )
            self.assertEqual(multi_res.status_code, 200)
            jobs = multi_res.json()["jobs"]
            self.assertEqual(jobs[0]["title"], "MERN Role")
            self.assertEqual(jobs[0]["rank"], 1)

    def test_docx_and_career_coach_outputs(self) -> None:
        from docx import Document

        doc = Document()
        doc.add_paragraph("React and Node.js Developer with MongoDB, Express, SQL, Git.")
        buf = io.BytesIO()
        doc.save(buf)
        extracted = extract_text_from_docx(buf.getvalue())
        self.assertIn("MongoDB", extracted)

        report = self.engine.analyze(
            extracted,
            "Required: React, Node.js, MongoDB, Docker, AWS.",
        )
        self.assertEqual(len(report["ats_breakdown"]["parameters"]), 6)
        self.assertGreater(len(report["job_recommendations"]), 0)
        self.assertGreater(len(report["career_roadmap"]), 0)
        self.assertGreater(len(report["interview_prep"]), 0)
        self.assertIn("current_level", report["career_profile"])

    def test_job_application_tracker_crud(self) -> None:
        with TestClient(app) as client:
            create_res = client.post(
                "/api/applications",
                json={
                    "company_name": "Acme Tech",
                    "job_role": "MERN Developer",
                    "applied_date": "2026-12-07",
                    "resume_version": "Resume_v2.pdf",
                    "match_score": 84.5,
                    "status": "Applied",
                },
            )
            self.assertEqual(create_res.status_code, 200)
            app_id = create_res.json()["id"]

            patch_res = client.patch(
                f"/api/applications/{app_id}",
                json={"status": "Interview", "interview_date": "2026-12-15"},
            )
            self.assertEqual(patch_res.status_code, 200)

            list_res = client.get("/api/applications")
            self.assertTrue(any(i["id"] == app_id and i["status"] == "Interview" for i in list_res.json()["items"]))

            del_res = client.delete(f"/api/applications/{app_id}")
            self.assertEqual(del_res.status_code, 200)

    def test_scanned_blank_pdf_rejected_gracefully(self) -> None:
        writer = PdfWriter()
        writer.add_blank_page(width=612, height=792)
        buf = io.BytesIO()
        writer.write(buf)
        blank_pdf_bytes = buf.getvalue()

        extracted = extract_text_from_pdf(blank_pdf_bytes)
        self.assertEqual(extracted, "")

        with TestClient(app) as client:
            res = client.post(
                "/api/analyze",
                data={"job_description": "Looking for a Python Developer with SQL and Docker."},
                files={"resume_file": ("scanned.pdf", blank_pdf_bytes, "application/pdf")},
            )
            self.assertEqual(res.status_code, 400)
            self.assertIn("scanned image", res.json()["detail"].lower())

    def test_fastapi_sqlite_roundtrip(self) -> None:
        with TestClient(app) as client:
            res = client.post(
                "/api/analyze",
                data={
                    "resume_text": (
                        "Data Analyst skilled in SQL, Python, Pandas, Power BI, Tableau, Excel. "
                        "Education: B.Sc Statistics."
                    ),
                    "job_description": "Looking for Data Analyst with SQL, Python, Power BI, Tableau.",
                },
            )
            self.assertEqual(res.status_code, 200)
            body = res.json()
            self.assertIn("missing_required_skills", body)
            self.assertIn("top_matching_keywords", body)

            aid = body["id"]
            del_res = client.delete(f"/api/history/{aid}")
            self.assertEqual(del_res.status_code, 200)
            self.assertTrue(del_res.json()["deleted"])


if __name__ == "__main__":
    unittest.main()
