package com.hiresense.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(
    name = "resume_analyses",
    indexes = {
        @Index(name = "idx_analysis_candidate", columnList = "candidate_user_id"),
        @Index(name = "idx_analysis_resume_job", columnList = "resume_id, job_id"),
        @Index(name = "idx_analysis_cache", columnList = "resume_id, job_id, resume_version, job_version, config_hash")
    }
)
public class ResumeAnalysis {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "candidate_user_id", nullable = false, foreignKey = @ForeignKey(name = "fk_analysis_candidate"))
    private User candidateUser;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "resume_id", nullable = false, foreignKey = @ForeignKey(name = "fk_analysis_resume"))
    private Resume resume;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "job_id", nullable = false, foreignKey = @ForeignKey(name = "fk_analysis_job"))
    private Job job;

    @Column(name = "resume_version", nullable = false)
    private Integer resumeVersion;

    @Column(name = "job_version", nullable = false)
    private Integer jobVersion;

    @Column(name = "config_hash", nullable = false, length = 64)
    private String configHash;

    @Column(name = "overall_score", nullable = false)
    private Double overallScore;

    @Column(name = "skills_score", nullable = false)
    private Double skillsScore;

    @Column(name = "experience_score", nullable = false)
    private Double experienceScore;

    @Column(name = "education_score", nullable = false)
    private Double educationScore;

    @Column(name = "projects_score", nullable = false)
    private Double projectsScore;

    @Column(name = "score_explanation", columnDefinition = "TEXT")
    private String scoreExplanation;

    @Column(name = "matching_skills_json", columnDefinition = "TEXT")
    private String matchingSkillsJson;

    @Column(name = "partial_skills_json", columnDefinition = "TEXT")
    private String partialSkillsJson;

    @Column(name = "missing_skills_json", columnDefinition = "TEXT")
    private String missingSkillsJson;

    @Column(name = "relevant_experience_json", columnDefinition = "TEXT")
    private String relevantExperienceJson;

    @Column(name = "education_relevance_json", columnDefinition = "TEXT")
    private String educationRelevanceJson;

    @Column(name = "project_relevance_json", columnDefinition = "TEXT")
    private String projectRelevanceJson;

    @Column(name = "strengths_json", columnDefinition = "TEXT")
    private String strengthsJson;

    @Column(name = "improvements_json", columnDefinition = "TEXT")
    private String improvementsJson;

    @Column(name = "suggestions_json", columnDefinition = "TEXT")
    private String suggestionsJson;

    @Column(name = "unavailable_info_json", columnDefinition = "TEXT")
    private String unavailableInfoJson;

    @Column(name = "evidence_json", columnDefinition = "TEXT")
    private String evidenceJson;

    @Column(columnDefinition = "TEXT")
    private String summary;

    @Column(length = 500)
    private String disclaimer;

    @Column(name = "llm_model", length = 80)
    private String llmModel;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    protected void onCreate() {
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public User getCandidateUser() { return candidateUser; }
    public void setCandidateUser(User candidateUser) { this.candidateUser = candidateUser; }
    public Resume getResume() { return resume; }
    public void setResume(Resume resume) { this.resume = resume; }
    public Job getJob() { return job; }
    public void setJob(Job job) { this.job = job; }
    public Integer getResumeVersion() { return resumeVersion; }
    public void setResumeVersion(Integer resumeVersion) { this.resumeVersion = resumeVersion; }
    public Integer getJobVersion() { return jobVersion; }
    public void setJobVersion(Integer jobVersion) { this.jobVersion = jobVersion; }
    public String getConfigHash() { return configHash; }
    public void setConfigHash(String configHash) { this.configHash = configHash; }
    public Double getOverallScore() { return overallScore; }
    public void setOverallScore(Double overallScore) { this.overallScore = overallScore; }
    public Double getSkillsScore() { return skillsScore; }
    public void setSkillsScore(Double skillsScore) { this.skillsScore = skillsScore; }
    public Double getExperienceScore() { return experienceScore; }
    public void setExperienceScore(Double experienceScore) { this.experienceScore = experienceScore; }
    public Double getEducationScore() { return educationScore; }
    public void setEducationScore(Double educationScore) { this.educationScore = educationScore; }
    public Double getProjectsScore() { return projectsScore; }
    public void setProjectsScore(Double projectsScore) { this.projectsScore = projectsScore; }
    public String getScoreExplanation() { return scoreExplanation; }
    public void setScoreExplanation(String scoreExplanation) { this.scoreExplanation = scoreExplanation; }
    public String getMatchingSkillsJson() { return matchingSkillsJson; }
    public void setMatchingSkillsJson(String matchingSkillsJson) { this.matchingSkillsJson = matchingSkillsJson; }
    public String getPartialSkillsJson() { return partialSkillsJson; }
    public void setPartialSkillsJson(String partialSkillsJson) { this.partialSkillsJson = partialSkillsJson; }
    public String getMissingSkillsJson() { return missingSkillsJson; }
    public void setMissingSkillsJson(String missingSkillsJson) { this.missingSkillsJson = missingSkillsJson; }
    public String getRelevantExperienceJson() { return relevantExperienceJson; }
    public void setRelevantExperienceJson(String relevantExperienceJson) { this.relevantExperienceJson = relevantExperienceJson; }
    public String getEducationRelevanceJson() { return educationRelevanceJson; }
    public void setEducationRelevanceJson(String educationRelevanceJson) { this.educationRelevanceJson = educationRelevanceJson; }
    public String getProjectRelevanceJson() { return projectRelevanceJson; }
    public void setProjectRelevanceJson(String projectRelevanceJson) { this.projectRelevanceJson = projectRelevanceJson; }
    public String getStrengthsJson() { return strengthsJson; }
    public void setStrengthsJson(String strengthsJson) { this.strengthsJson = strengthsJson; }
    public String getImprovementsJson() { return improvementsJson; }
    public void setImprovementsJson(String improvementsJson) { this.improvementsJson = improvementsJson; }
    public String getSuggestionsJson() { return suggestionsJson; }
    public void setSuggestionsJson(String suggestionsJson) { this.suggestionsJson = suggestionsJson; }
    public String getUnavailableInfoJson() { return unavailableInfoJson; }
    public void setUnavailableInfoJson(String unavailableInfoJson) { this.unavailableInfoJson = unavailableInfoJson; }
    public String getEvidenceJson() { return evidenceJson; }
    public void setEvidenceJson(String evidenceJson) { this.evidenceJson = evidenceJson; }
    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }
    public String getDisclaimer() { return disclaimer; }
    public void setDisclaimer(String disclaimer) { this.disclaimer = disclaimer; }
    public String getLlmModel() { return llmModel; }
    public void setLlmModel(String llmModel) { this.llmModel = llmModel; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
