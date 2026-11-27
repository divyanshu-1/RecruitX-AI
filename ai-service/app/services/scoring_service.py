from dataclasses import dataclass
from typing import List
from app.schemas.models import (
    AnalyzeResumeRequest,
    GeminiStructuredAnalysis,
    PartialSkillItem,
    RetrievedChunk,
    SkillEvidenceItem,
)

DISCLAIMER_TEXT = (
    "This compatibility score is an informational estimate grounded in retrieved resume chunks "
    "and stated job requirements. It is not a guarantee of hiring or candidate suitability."
)


@dataclass
class ComputedScores:
    overall_score: float
    skills_score: float
    experience_score: float
    education_score: float
    projects_score: float
    score_explanation: str
    verified_matching_skills: List[SkillEvidenceItem]
    verified_partial_skills: List[PartialSkillItem]
    verified_missing_skills: List[str]
    unavailable_notes: List[str]


def _chunk_text_map(chunks: List[RetrievedChunk]) -> dict[int, str]:
    return {c.chunk_index: c.text.lower() for c in chunks}


def _all_chunks_lower(chunks: List[RetrievedChunk]) -> str:
    return "\n".join(c.text.lower() for c in chunks)


def _skill_supported_by_chunks(skill_name: str, evidence: str, combined_lower: str) -> bool:
    s = skill_name.strip().lower()
    if not s:
        return False
    # Check direct token or evidence presence in retrieved chunks
    if s in combined_lower:
        return True
    if evidence and evidence.strip().lower()[:24] in combined_lower:
        return True
    # Also allow multi-word skills where core token appears
    tokens = [t for t in s.replace("/", " ").replace("-", " ").split() if len(t) > 1]
    return any(tok in combined_lower for tok in tokens)


def compute_deterministic_scores(
    req: AnalyzeResumeRequest,
    analysis: GeminiStructuredAnalysis,
    chunks: List[RetrievedChunk],
) -> ComputedScores:
    combined_lower = _all_chunks_lower(chunks)
    unavailable_notes = list(analysis.unavailable_information)

    # 1. Verify skills against retrieved chunk text to prevent hallucinations
    verified_matching: List[SkillEvidenceItem] = []
    seen_matching_lower: set[str] = set()
    for item in analysis.matching_skills:
        if _skill_supported_by_chunks(item.skill, item.evidence, combined_lower):
            key = item.skill.strip().lower()
            if key not in seen_matching_lower:
                seen_matching_lower.add(key)
                verified_matching.append(item)

    verified_partial: List[PartialSkillItem] = []
    seen_partial_lower: set[str] = set()
    for item in analysis.partial_skills:
        if _skill_supported_by_chunks(item.matched_with or item.skill, item.evidence, combined_lower):
            key = item.skill.strip().lower()
            if key not in seen_matching_lower and key not in seen_partial_lower:
                seen_partial_lower.add(key)
                verified_partial.append(item)

    # Reconcile missing skills against required_skills
    required_clean = [s.strip() for s in req.required_skills if s and s.strip()]
    verified_missing: List[str] = []
    if required_clean:
        for req_skill in required_clean:
            rk = req_skill.lower()
            if rk in seen_matching_lower or rk in seen_partial_lower:
                continue
            # Also check exact direct mention in chunks in case Gemini missed one
            if rk in combined_lower:
                seen_matching_lower.add(rk)
                matching_chunk = next((c for c in chunks if rk in c.text.lower()), chunks[0])
                verified_matching.append(
                    SkillEvidenceItem(
                        skill=req_skill,
                        evidence=f"Found '{req_skill}' in retrieved resume chunk #{matching_chunk.chunk_index}.",
                        chunk_index=matching_chunk.chunk_index,
                        page_number=matching_chunk.page_number,
                    )
                )
            else:
                verified_missing.append(req_skill)
    else:
        verified_missing = list(analysis.missing_skills)

    # Skills Score (60% weight)
    if required_clean:
        total_req = len(required_clean)
        weighted_hits = len(verified_matching) + 0.5 * len(verified_partial)
        skills_score = round(min(100.0, max(0.0, (weighted_hits / total_req) * 100.0)), 1)
    else:
        total_identified = len(verified_matching) + len(verified_partial) + len(verified_missing)
        if total_identified > 0:
            skills_score = round(
                min(100.0, ((len(verified_matching) + 0.5 * len(verified_partial)) / total_identified) * 100.0),
                1,
            )
        else:
            avg_sim = sum(c.similarity_score for c in chunks) / max(1, len(chunks))
            skills_score = round(min(100.0, max(20.0, avg_sim * 110.0)), 1)
            unavailable_notes.append("Job had no explicit required_skills list; skills score estimated from semantic overlap.")

    # 2. Experience Score (20% weight)
    exp_map = {
        "STRONG": 90.0,
        "MODERATE": 72.0,
        "PARTIAL": 50.0,
        "INSUFFICIENT": 25.0,
        "UNAVAILABLE": 35.0,
    }
    experience_score = exp_map.get(analysis.experience_fit_level, 35.0)
    if analysis.experience_fit_level == "UNAVAILABLE":
        msg = "Work experience details were unavailable or insufficient in the top retrieved chunks."
        if msg not in unavailable_notes:
            unavailable_notes.append(msg)
    elif (
        analysis.candidate_years_evidenced is not None
        and req.min_experience_years is not None
        and req.min_experience_years > 0
    ):
        if analysis.candidate_years_evidenced >= req.min_experience_years and analysis.experience_fit_level in ("STRONG", "MODERATE"):
            experience_score = min(100.0, experience_score + 8.0)
        elif analysis.candidate_years_evidenced < req.min_experience_years:
            ratio = max(0.25, analysis.candidate_years_evidenced / req.min_experience_years)
            experience_score = round(min(experience_score, ratio * 80.0), 1)

    # 3. Education Score (10% weight)
    edu_map = {
        "HIGH": 95.0,
        "MODERATE": 75.0,
        "LOW": 45.0,
        "UNAVAILABLE": 40.0,
    }
    education_score = edu_map.get(analysis.education_relevance.status, 40.0)
    if analysis.education_relevance.status == "UNAVAILABLE":
        msg = "Education details were unavailable in the top retrieved resume chunks."
        if msg not in unavailable_notes:
            unavailable_notes.append(msg)

    # 4. Projects Score (10% weight)
    proj_map = {
        "HIGH": 92.0,
        "MODERATE": 74.0,
        "LOW": 48.0,
        "UNAVAILABLE": 35.0,
    }
    projects_score = proj_map.get(analysis.project_relevance.status, 35.0)
    if analysis.project_relevance.status == "UNAVAILABLE":
        msg = "Project details were unavailable in the top retrieved resume chunks."
        if msg not in unavailable_notes:
            unavailable_notes.append(msg)

    overall_score = round(
        0.60 * skills_score
        + 0.20 * experience_score
        + 0.10 * education_score
        + 0.10 * projects_score,
        1,
    )

    explanation = (
        f"Weighted score = (0.60 × {skills_score} Skills) + "
        f"(0.20 × {experience_score} Experience) + "
        f"(0.10 × {education_score} Education) + "
        f"(0.10 × {projects_score} Projects) = {overall_score}/100. "
        f"Skills match is derived from {len(verified_matching)} full and {len(verified_partial)} partial "
        f"evidence-verified skills out of {len(required_clean) if required_clean else 'extracted'} requirements."
    )

    # Deduplicate unavailable notes preserving order
    dedup_unavailable = list(dict.fromkeys(note.strip() for note in unavailable_notes if note and note.strip()))

    return ComputedScores(
        overall_score=overall_score,
        skills_score=skills_score,
        experience_score=experience_score,
        education_score=education_score,
        projects_score=projects_score,
        score_explanation=explanation,
        verified_matching_skills=verified_matching,
        verified_partial_skills=verified_partial,
        verified_missing_skills=verified_missing,
        unavailable_notes=dedup_unavailable,
    )
