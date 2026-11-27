import hashlib
from fastapi import HTTPException, status

from app.core.config import get_settings
from app.schemas.models import AnalyzeResumeRequest, AnalyzeResumeResponse
from app.services.gemini_service import get_gemini_service
from app.services.scoring_service import DISCLAIMER_TEXT, compute_deterministic_scores
from app.services.vector_service import get_vector_service


def compute_config_hash(top_k: int) -> str:
    settings = get_settings()
    raw = f"{settings.EMBEDDING_MODEL}|{settings.RAG_CHUNK_SIZE}|{settings.RAG_CHUNK_OVERLAP}|{top_k}|{settings.GEMINI_MODEL}|v1"
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()[:16]


def build_retrieval_query(req: AnalyzeResumeRequest) -> str:
    parts = [
        f"Job Title: {req.job_title}",
        f"Required Skills: {', '.join(req.required_skills)}" if req.required_skills else "",
        f"Experience Required: {req.experience_required}" if req.experience_required else "",
        f"Description: {req.job_description}",
        f"Responsibilities: {req.responsibilities}" if req.responsibilities else "",
        f"Qualifications: {req.qualifications}" if req.qualifications else "",
    ]
    return "\n".join(p for p in parts if p)


def run_rag_analysis(req: AnalyzeResumeRequest) -> AnalyzeResumeResponse:
    settings = get_settings()
    top_k = req.top_k or settings.RAG_TOP_K
    vector_service = get_vector_service()

    query_text = build_retrieval_query(req)
    chunks = vector_service.retrieve_relevant_chunks(
        resume_id=req.resume_id,
        candidate_id=req.candidate_id,
        query_text=query_text,
        top_k=top_k,
    )

    if not chunks:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=(
                f"No vector chunks found in ChromaDB for resume_id={req.resume_id} "
                f"and candidate_id={req.candidate_id}. Please re-upload or re-index the resume."
            ),
        )

    gemini_service = get_gemini_service()
    structured = gemini_service.analyze_with_context(req, chunks)
    computed = compute_deterministic_scores(req, structured, chunks)

    return AnalyzeResumeResponse(
        resume_id=req.resume_id,
        candidate_id=req.candidate_id,
        resume_version=req.resume_version,
        job_id=req.job_id,
        job_version=req.job_version,
        config_hash=compute_config_hash(top_k),
        overall_score=computed.overall_score,
        skills_score=computed.skills_score,
        experience_score=computed.experience_score,
        education_score=computed.education_score,
        projects_score=computed.projects_score,
        score_explanation=computed.score_explanation,
        matching_skills=computed.verified_matching_skills,
        partial_skills=computed.verified_partial_skills,
        missing_skills=computed.verified_missing_skills,
        relevant_experience=structured.relevant_experience,
        education_relevance=structured.education_relevance,
        project_relevance=structured.project_relevance,
        strengths=structured.strengths,
        areas_for_improvement=structured.areas_for_improvement,
        actionable_suggestions=structured.actionable_suggestions,
        unavailable_information=computed.unavailable_notes,
        supporting_evidence=chunks,
        summary=structured.summary,
        disclaimer=DISCLAIMER_TEXT,
        llm_model=settings.GEMINI_MODEL,
    )
