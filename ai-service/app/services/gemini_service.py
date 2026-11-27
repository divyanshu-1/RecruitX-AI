import json
import logging
import re
from typing import List
from fastapi import HTTPException, status
from google import genai
from google.genai import errors as genai_errors
from google.genai import types
from pydantic import ValidationError

from app.core.config import get_settings
from app.schemas.models import (
    AnalyzeResumeRequest,
    GeminiStructuredAnalysis,
    RetrievedChunk,
)

logger = logging.getLogger("hiresense.gemini")

EMAIL_REGEX = re.compile(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}")
PHONE_REGEX = re.compile(r"(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)?\d{3}[\s.-]?\d{4}")


def redact_pii(text: str) -> str:
    text = EMAIL_REGEX.sub("[REDACTED_EMAIL]", text)
    text = PHONE_REGEX.sub("[REDACTED_PHONE]", text)
    return text


def build_rag_prompt(req: AnalyzeResumeRequest, chunks: List[RetrievedChunk]) -> str:
    formatted_chunks = []
    for c in chunks:
        sanitized = redact_pii(c.text)
        formatted_chunks.append(
            f"[Chunk #{c.chunk_index} | Page {c.page_number} | Similarity {c.similarity_score}]\n{sanitized}"
        )
    context_block = "\n\n---\n\n".join(formatted_chunks)
    skills_str = ", ".join(req.required_skills) if req.required_skills else "Not explicitly enumerated; infer from job description"

    return f"""You are an evidence-grounded technical recruiter AI assistant.
Analyze the candidate's RETRIEVED RESUME CHUNKS against the TARGET JOB DESCRIPTION.

STRICT GROUNDING RULES:
1. Rely ONLY on the retrieved resume chunks provided below. Do NOT assume, extrapolate, or invent any skill, degree, company, job duration, project, or certification.
2. Every matching skill, partial skill, experience item, education detail, and project must include exact evidence text and its `chunk_index` and `page_number`.
3. If the retrieved chunks do NOT contain enough information for experience, education, projects, or specific skills, set the relevant status to "UNAVAILABLE" and explicitly add a clear note in `unavailable_information`. Do NOT treat missing chunk coverage as negative proof of unsuitability.
4. For `missing_skills`, include ONLY required skills from the job that have zero evidence in the retrieved resume chunks.
5. Keep `summary`, `strengths`, `areas_for_improvement`, and `actionable_suggestions` concise, objective, and grounded in retrieved evidence.
6. Do NOT include any hiring guarantee or numeric overall score.

TARGET JOB:
- Title: {req.job_title}
- Company: {req.company_name}
- Experience Required: {req.experience_required or 'Not specified'} (Min Years: {req.min_experience_years or 0})
- Required Skills: {skills_str}
- Description:
{req.job_description}
- Responsibilities:
{req.responsibilities or 'Not specified'}
- Qualifications:
{req.qualifications or 'Not specified'}

RETRIEVED RESUME CHUNKS (Top {len(chunks)} semantic matches):
{context_block}

Return ONLY valid JSON matching the requested schema."""


class GeminiService:
    def __init__(self) -> None:
        self.settings = get_settings()

    def analyze_with_context(
        self,
        req: AnalyzeResumeRequest,
        chunks: List[RetrievedChunk],
    ) -> GeminiStructuredAnalysis:
        # Reload settings on each request so .env key updates take effect immediately without restart
        from app.core.config import Settings
        fresh_settings = Settings()
        api_key = (fresh_settings.GEMINI_API_KEY or "").strip().strip('"').strip("'")
        if (
            not api_key
            or api_key.startswith("your_")
            or api_key.startswith("REPLACE_")
        ):
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="GEMINI_API_KEY is not configured. Please set a valid Gemini API key in .env.",
            )

        prompt = build_rag_prompt(req, chunks)

        fallback_models = [
            fresh_settings.GEMINI_MODEL,
            "gemini-3.5-flash-lite",
            "gemini-3.7-flash",
            "gemini-3.6-flash",
            "gemini-3.8-flash",
        ]
        # Preserve order and deduplicate
        candidate_models = list(dict.fromkeys(m for m in fallback_models if m))

        client = genai.Client(
            api_key=api_key,
            http_options=types.HttpOptions(
                timeout=min(fresh_settings.GEMINI_TIMEOUT_SECONDS, 22) * 1000,
                retry_options=types.HttpRetryOptions(attempts=1),
            ),
        )

        response = None
        last_error: Exception | None = None
        for model_name in candidate_models:
            try:
                response = client.models.generate_content(
                    model=model_name,
                    contents=prompt,
                    config=types.GenerateContentConfig(
                        temperature=0.1,
                        response_mime_type="application/json",
                        response_schema=GeminiStructuredAnalysis,
                    ),
                )
                break
            except genai_errors.APIError as exc:
                code = getattr(exc, "code", None)
                msg = str(exc)
                logger.warning("Gemini APIError on model %s (code=%s): %s", model_name, code, msg)
                if code == 429 or "RESOURCE_EXHAUSTED" in msg.upper():
                    raise HTTPException(
                        status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                        detail="Gemini API rate limit reached. Please retry shortly.",
                    ) from exc
                if "API_KEY_INVALID" in msg or "API key not valid" in msg or code in (401, 403):
                    raise HTTPException(
                        status_code=status.HTTP_502_BAD_GATEWAY,
                        detail=(
                            "Gemini API key was rejected by Google (API_KEY_INVALID). "
                            "Make sure GEMINI_API_KEY in .env is a valid Google AI Studio key (starts with 'AQ.' or 'AIza...') "
                            "without extra leading characters or quotes."
                        ),
                    ) from exc
                last_error = exc
                # Retry next fallback model on 404 (unavailable model) or 503/504 transient errors
                if code in (404, 500, 503, 504):
                    continue
                raise HTTPException(
                    status_code=status.HTTP_502_BAD_GATEWAY,
                    detail=f"Gemini API request failed: {msg}",
                ) from exc
            except TimeoutError as exc:
                logger.warning("Gemini API timeout on model %s: %s", model_name, exc)
                last_error = exc
                continue
            except Exception as exc:
                logger.error("Unexpected Gemini error on model %s: %s", model_name, exc)
                last_error = exc
                if "timeout" in str(exc).lower() or "deadline" in str(exc).lower():
                    continue
                raise HTTPException(
                    status_code=status.HTTP_502_BAD_GATEWAY,
                    detail=f"Failed to communicate with Gemini AI service: {exc}",
                ) from exc

        if response is None:
            if isinstance(last_error, TimeoutError) or (last_error and ("504" in str(last_error) or "DEADLINE" in str(last_error).upper())):
                raise HTTPException(
                    status_code=status.HTTP_504_GATEWAY_TIMEOUT,
                    detail="Gemini AI service timed out across all fallback models. Please retry shortly.",
                )
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail=f"Gemini AI service failed after trying fallback models: {last_error}",
            )

        raw_text = getattr(response, "text", None)
        if not raw_text:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="Gemini returned an empty response.",
            )

        try:
            parsed = json.loads(raw_text)
            return GeminiStructuredAnalysis.model_validate(parsed)
        except (json.JSONDecodeError, ValidationError) as exc:
            logger.error("Invalid Gemini JSON output: %s | Raw: %s", exc, raw_text[:500])
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="Gemini returned an invalid or malformed structured response.",
            ) from exc


_gemini_service: GeminiService | None = None


def get_gemini_service() -> GeminiService:
    global _gemini_service
    if _gemini_service is None:
        _gemini_service = GeminiService()
    return _gemini_service
