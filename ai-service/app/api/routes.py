from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status

from app.core.config import get_settings
from app.core.security import verify_internal_secret
from app.schemas.models import (
    AnalyzeResumeRequest,
    AnalyzeResumeResponse,
    DeleteVectorsResponse,
    ProcessResumeResponse,
)
from app.services.pdf_service import extract_pdf_pages
from app.services.rag_pipeline import run_rag_analysis
from app.services.vector_service import get_vector_service

router = APIRouter(prefix="/api/v1", dependencies=[Depends(verify_internal_secret)])


@router.post("/resumes/process", response_model=ProcessResumeResponse)
async def process_resume(
    resume_id: int = Form(...),
    candidate_id: int = Form(...),
    resume_version: int = Form(1),
    file: UploadFile = File(...),
) -> ProcessResumeResponse:
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF files are accepted.",
        )

    file_bytes = await file.read()
    extracted = extract_pdf_pages(file_bytes)

    vector_service = get_vector_service()
    chunk_count = vector_service.index_resume(
        resume_id=resume_id,
        candidate_id=candidate_id,
        resume_version=resume_version,
        pages=extracted.pages,
    )
    if chunk_count == 0:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Failed to generate text chunks from the PDF.",
        )

    settings = get_settings()
    return ProcessResumeResponse(
        resume_id=resume_id,
        candidate_id=candidate_id,
        resume_version=resume_version,
        page_count=extracted.page_count,
        chunk_count=chunk_count,
        extracted_text_preview=extracted.preview,
        embedding_model=settings.EMBEDDING_MODEL,
        collection_name=settings.CHROMA_COLLECTION_NAME,
    )


@router.post("/resumes/analyze", response_model=AnalyzeResumeResponse)
async def analyze_resume(request: AnalyzeResumeRequest) -> AnalyzeResumeResponse:
    return run_rag_analysis(request)


@router.delete("/resumes/{resume_id}/vectors", response_model=DeleteVectorsResponse)
async def delete_resume_vectors(
    resume_id: int,
    candidate_id: int,
) -> DeleteVectorsResponse:
    vector_service = get_vector_service()
    deleted_count = vector_service.delete_resume_vectors(
        resume_id=resume_id,
        candidate_id=candidate_id,
    )
    return DeleteVectorsResponse(
        resume_id=resume_id,
        candidate_id=candidate_id,
        deleted_count=deleted_count,
    )
