from typing import List, Literal, Optional
from pydantic import BaseModel, Field


class ProcessResumeResponse(BaseModel):
    resume_id: int
    candidate_id: int
    resume_version: int
    page_count: int
    chunk_count: int
    extracted_text_preview: str
    embedding_model: str
    collection_name: str
    status: str = "INDEXED"


class DeleteVectorsResponse(BaseModel):
    resume_id: int
    candidate_id: int
    deleted_count: int
    status: str = "DELETED"


class AnalyzeResumeRequest(BaseModel):
    resume_id: int
    candidate_id: int
    resume_version: int = 1
    job_id: int
    job_version: int = 1
    job_title: str
    company_name: str
    job_description: str
    responsibilities: Optional[str] = None
    qualifications: Optional[str] = None
    experience_required: Optional[str] = None
    min_experience_years: Optional[int] = 0
    required_skills: List[str] = Field(default_factory=list)
    top_k: Optional[int] = None


class RetrievedChunk(BaseModel):
    chunk_index: int
    page_number: int
    similarity_score: float
    text: str


class SkillEvidenceItem(BaseModel):
    skill: str
    evidence: str
    chunk_index: Optional[int] = None
    page_number: Optional[int] = None


class PartialSkillItem(BaseModel):
    skill: str
    matched_with: str
    reason: str
    evidence: str
    chunk_index: Optional[int] = None
    page_number: Optional[int] = None


class RelevantExperienceItem(BaseModel):
    role_or_area: str
    duration_or_detail: str
    relevance: str
    evidence: str
    chunk_index: Optional[int] = None
    page_number: Optional[int] = None


class EducationRelevance(BaseModel):
    status: Literal["HIGH", "MODERATE", "LOW", "UNAVAILABLE"] = "UNAVAILABLE"
    details: str
    evidence: Optional[str] = None
    chunk_index: Optional[int] = None
    page_number: Optional[int] = None


class ProjectItem(BaseModel):
    name: str
    relevance: str
    evidence: str
    chunk_index: Optional[int] = None
    page_number: Optional[int] = None


class ProjectRelevance(BaseModel):
    status: Literal["HIGH", "MODERATE", "LOW", "UNAVAILABLE"] = "UNAVAILABLE"
    details: str
    projects: List[ProjectItem] = Field(default_factory=list)


class GeminiStructuredAnalysis(BaseModel):
    matching_skills: List[SkillEvidenceItem] = Field(default_factory=list)
    partial_skills: List[PartialSkillItem] = Field(default_factory=list)
    missing_skills: List[str] = Field(default_factory=list)
    relevant_experience: List[RelevantExperienceItem] = Field(default_factory=list)
    experience_fit_level: Literal["STRONG", "MODERATE", "PARTIAL", "INSUFFICIENT", "UNAVAILABLE"] = "UNAVAILABLE"
    candidate_years_evidenced: Optional[float] = None
    education_relevance: EducationRelevance = Field(
        default_factory=lambda: EducationRelevance(
            status="UNAVAILABLE",
            details="No education evidence found in retrieved resume chunks.",
        )
    )
    project_relevance: ProjectRelevance = Field(
        default_factory=lambda: ProjectRelevance(
            status="UNAVAILABLE",
            details="No project evidence found in retrieved resume chunks.",
            projects=[],
        )
    )
    strengths: List[str] = Field(default_factory=list)
    areas_for_improvement: List[str] = Field(default_factory=list)
    actionable_suggestions: List[str] = Field(default_factory=list)
    unavailable_information: List[str] = Field(default_factory=list)
    summary: str = ""


class AnalyzeResumeResponse(BaseModel):
    resume_id: int
    candidate_id: int
    resume_version: int
    job_id: int
    job_version: int
    config_hash: str
    overall_score: float
    skills_score: float
    experience_score: float
    education_score: float
    projects_score: float
    score_explanation: str
    matching_skills: List[SkillEvidenceItem]
    partial_skills: List[PartialSkillItem]
    missing_skills: List[str]
    relevant_experience: List[RelevantExperienceItem]
    education_relevance: EducationRelevance
    project_relevance: ProjectRelevance
    strengths: List[str]
    areas_for_improvement: List[str]
    actionable_suggestions: List[str]
    unavailable_information: List[str]
    supporting_evidence: List[RetrievedChunk]
    summary: str
    disclaimer: str
    llm_model: str
