import os
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import pymupdf
from fastapi.testclient import TestClient

AI_SERVICE_ROOT = Path(__file__).resolve().parents[1]
if str(AI_SERVICE_ROOT) not in sys.path:
    sys.path.insert(0, str(AI_SERVICE_ROOT))

# Configure isolated test chroma directory before importing app
TEST_CHROMA_DIR = tempfile.mkdtemp(prefix="hiresense_chroma_test_")
os.environ["CHROMA_PERSIST_DIRECTORY"] = TEST_CHROMA_DIR
os.environ["AI_SERVICE_SECRET"] = "test-secret-123"
os.environ["GEMINI_API_KEY"] = ""

from app.main import app  # noqa: E402
from app.schemas.models import (  # noqa: E402
    AnalyzeResumeRequest,
    EducationRelevance,
    GeminiStructuredAnalysis,
    ProjectRelevance,
    SkillEvidenceItem,
)


def make_sample_pdf_bytes(text: str) -> bytes:
    doc = pymupdf.open()
    page = doc.new_page()
    page.insert_text((72, 72), text)
    pdf_bytes = doc.tobytes()
    doc.close()
    return pdf_bytes


class TestAiServicePipeline(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app)
        cls.headers = {"X-AI-Service-Secret": "test-secret-123"}

    def test_health_endpoint(self):
        res = self.client.get("/health")
        self.assertEqual(res.status_code, 200)
        body = res.json()
        self.assertEqual(body["status"], "UP")
        self.assertEqual(body["rag_config"]["chunk_size"], 800)

    def test_internal_secret_required(self):
        res = self.client.post("/api/v1/resumes/analyze", json={
            "resume_id": 1,
            "candidate_id": 1,
            "job_id": 1,
            "job_title": "Dev",
            "company_name": "Acme",
            "job_description": "Java Spring Boot",
        })
        self.assertEqual(res.status_code, 401)

    def test_invalid_pdf_rejected(self):
        res = self.client.post(
            "/api/v1/resumes/process",
            headers=self.headers,
            data={"resume_id": "99", "candidate_id": "10", "resume_version": "1"},
            files={"file": ("fake.pdf", b"NOT_A_PDF", "application/pdf")},
        )
        self.assertEqual(res.status_code, 400)

    def test_pdf_extraction_chunking_chromadb_isolation_and_scoring(self):
        pdf_bytes = make_sample_pdf_bytes(
            "Aarav Mehta\nSenior Software Engineer with 4 years of experience in Java, Spring Boot, MySQL, and Docker.\n"
            "Education: B.Tech in Computer Science.\n"
            "Projects: Built HireSense microservice with REST APIs."
        )
        # 1. Process PDF into ChromaDB for candidate 10, resume 101
        res = self.client.post(
            "/api/v1/resumes/process",
            headers=self.headers,
            data={"resume_id": "101", "candidate_id": "10", "resume_version": "1"},
            files={"file": ("aarav.pdf", pdf_bytes, "application/pdf")},
        )
        self.assertEqual(res.status_code, 200, res.text)
        body = res.json()
        self.assertEqual(body["status"], "INDEXED")
        self.assertGreaterEqual(body["chunk_count"], 1)
        self.assertEqual(body["page_count"], 1)

        # 2. Missing GEMINI_API_KEY returns clean 503
        analyze_payload = {
            "resume_id": 101,
            "candidate_id": 10,
            "resume_version": 1,
            "job_id": 5,
            "job_version": 1,
            "job_title": "Java Engineer",
            "company_name": "NovaCloud",
            "job_description": "Looking for Java, Spring Boot, MySQL, and Kubernetes engineer.",
            "min_experience_years": 3,
            "required_skills": ["Java", "Spring Boot", "MySQL", "Kubernetes"],
        }
        missing_key_res = self.client.post("/api/v1/resumes/analyze", headers=self.headers, json=analyze_payload)
        self.assertEqual(missing_key_res.status_code, 503)

        # 3. Cross-candidate isolation: candidate_id=999 cannot retrieve resume 101 chunks
        isolated_payload = dict(analyze_payload, candidate_id=999)
        isolated_res = self.client.post("/api/v1/resumes/analyze", headers=self.headers, json=isolated_payload)
        self.assertEqual(isolated_res.status_code, 404)

        # 4. Mock Gemini structured output and verify deterministic 60/20/10/10 scoring + evidence
        mocked_gemini = GeminiStructuredAnalysis(
            matching_skills=[
                SkillEvidenceItem(skill="Java", evidence="4 years of experience in Java", chunk_index=0, page_number=1),
                SkillEvidenceItem(skill="Spring Boot", evidence="Spring Boot, MySQL, and Docker", chunk_index=0, page_number=1),
                SkillEvidenceItem(skill="MySQL", evidence="Spring Boot, MySQL, and Docker", chunk_index=0, page_number=1),
                # Hallucinated skill not in chunks should be filtered out by deterministic scorer!
                SkillEvidenceItem(skill="Rust", evidence="Rust systems programming", chunk_index=0, page_number=1),
            ],
            missing_skills=["Kubernetes"],
            experience_fit_level="STRONG",
            candidate_years_evidenced=4.0,
            education_relevance=EducationRelevance(status="HIGH", details="B.Tech in Computer Science", evidence="B.Tech in Computer Science", chunk_index=0, page_number=1),
            project_relevance=ProjectRelevance(status="MODERATE", details="Built HireSense microservice", projects=[]),
            strengths=["Strong Java & Spring Boot backend foundation"],
            areas_for_improvement=["Add Kubernetes experience if applicable"],
            actionable_suggestions=["Highlight container orchestration exposure"],
            summary="Good fit for Java Engineer.",
        )

        with patch("app.services.gemini_service.GeminiService.analyze_with_context", return_value=mocked_gemini):
            ok_res = self.client.post("/api/v1/resumes/analyze", headers=self.headers, json=analyze_payload)
            self.assertEqual(ok_res.status_code, 200, ok_res.text)
            data = ok_res.json()
            # 3 of 4 required skills matched => 75.0% skills score; Rust was filtered out!
            self.assertEqual(data["skills_score"], 75.0)
            self.assertEqual(data["missing_skills"], ["Kubernetes"])
            self.assertEqual(len(data["supporting_evidence"]), 1)
            self.assertGreater(data["overall_score"], 70.0)

        # 5. Delete vectors
        del_res = self.client.delete(
            "/api/v1/resumes/101/vectors",
            headers=self.headers,
            params={"candidate_id": 10},
        )
        self.assertEqual(del_res.status_code, 200)
        self.assertGreaterEqual(del_res.json()["deleted_count"], 1)


if __name__ == "__main__":
    unittest.main()
