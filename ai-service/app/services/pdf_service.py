from dataclasses import dataclass
from typing import List
import pymupdf
from fastapi import HTTPException, status
from app.core.config import get_settings


@dataclass
class PageText:
    page_number: int
    text: str


@dataclass
class ExtractedPDF:
    page_count: int
    pages: List[PageText]
    preview: str


def extract_pdf_pages(file_bytes: bytes) -> ExtractedPDF:
    settings = get_settings()
    if not file_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty.",
        )

    if len(file_bytes) > settings.MAX_PDF_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"PDF exceeds maximum allowed size of {settings.MAX_PDF_SIZE_BYTES // (1024 * 1024)} MB.",
        )

    if not file_bytes[:5] == b"%PDF-":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid PDF file signature. Only genuine PDF files are allowed.",
        )

    try:
        doc = pymupdf.open(stream=file_bytes, filetype="pdf")
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to parse PDF document: {exc}",
        ) from exc

    try:
        if doc.needs_pass:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Password-protected PDFs are not supported. Please upload an unlocked PDF.",
            )

        pages: List[PageText] = []
        full_text_parts: List[str] = []

        for idx, page in enumerate(doc):
            raw_text = page.get_text("text") or ""
            cleaned = "\n".join(line.strip() for line in raw_text.splitlines() if line.strip())
            if cleaned:
                pages.append(PageText(page_number=idx + 1, text=cleaned))
                full_text_parts.append(cleaned)

        page_count = doc.page_count
        if not pages:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="No extractable text found in the PDF. Scanned image-only PDFs are not supported without OCR.",
            )

        combined = "\n\n".join(full_text_parts)
        preview = combined[:600].strip()
        return ExtractedPDF(page_count=page_count, pages=pages, preview=preview)
    finally:
        doc.close()
