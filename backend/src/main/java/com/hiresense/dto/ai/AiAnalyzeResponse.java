package com.hiresense.dto.ai;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.databind.JsonNode;

public class AiAnalyzeResponse {
    @JsonProperty("resume_id")
    private Long resumeId;

    @JsonProperty("candidate_id")
    private Long candidateId;

    @JsonProperty("resume_version")
    private Integer resumeVersion;

    @JsonProperty("job_id")
    private Long jobId;

    @JsonProperty("job_version")
    private Integer jobVersion;

    @JsonProperty("config_hash")
    private String configHash;

    @JsonProperty("overall_score")
    private Double overallScore;

    @JsonProperty("skills_score")
    private Double skillsScore;

    @JsonProperty("experience_score")
    private Double experienceScore;

    @JsonProperty("education_score")
    private Double educationScore;

    @JsonProperty("projects_score")
    private Double projectsScore;

    @JsonProperty("score_explanation")
    private String scoreExplanation;

    @JsonProperty("matching_skills")
    private JsonNode matchingSkills;

    @JsonProperty("partial_skills")
    private JsonNode partialSkills;

    @JsonProperty("missing_skills")
    private JsonNode missingSkills;

    @JsonProperty("relevant_experience")
    private JsonNode relevantExperience;

    @JsonProperty("education_relevance")
    private JsonNode educationRelevance;

    @JsonProperty("project_relevance")
    private JsonNode projectRelevance;

    private JsonNode strengths;

    @JsonProperty("areas_for_improvement")
    private JsonNode areasForImprovement;

    @JsonProperty("actionable_suggestions")
    private JsonNode actionableSuggestions;

    @JsonProperty("unavailable_information")
    private JsonNode unavailableInformation;

    @JsonProperty("supporting_evidence")
    private JsonNode supportingEvidence;

    private String summary;
    private String disclaimer;

    @JsonProperty("llm_model")
    private String llmModel;

    public Long getResumeId() { return resumeId; }
    public void setResumeId(Long resumeId) { this.resumeId = resumeId; }
    public Long getCandidateId() { return candidateId; }
    public void setCandidateId(Long candidateId) { this.candidateId = candidateId; }
    public Integer getResumeVersion() { return resumeVersion; }
    public void setResumeVersion(Integer resumeVersion) { this.resumeVersion = resumeVersion; }
    public Long getJobId() { return jobId; }
    public void setJobId(Long jobId) { this.jobId = jobId; }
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
    public JsonNode getMatchingSkills() { return matchingSkills; }
    public void setMatchingSkills(JsonNode matchingSkills) { this.matchingSkills = matchingSkills; }
    public JsonNode getPartialSkills() { return partialSkills; }
    public void setPartialSkills(JsonNode partialSkills) { this.partialSkills = partialSkills; }
    public JsonNode getMissingSkills() { return missingSkills; }
    public void setMissingSkills(JsonNode missingSkills) { this.missingSkills = missingSkills; }
    public JsonNode getRelevantExperience() { return relevantExperience; }
    public void setRelevantExperience(JsonNode relevantExperience) { this.relevantExperience = relevantExperience; }
    public JsonNode getEducationRelevance() { return educationRelevance; }
    public void setEducationRelevance(JsonNode educationRelevance) { this.educationRelevance = educationRelevance; }
    public JsonNode getProjectRelevance() { return projectRelevance; }
    public void setProjectRelevance(JsonNode projectRelevance) { this.projectRelevance = projectRelevance; }
    public JsonNode getStrengths() { return strengths; }
    public void setStrengths(JsonNode strengths) { this.strengths = strengths; }
    public JsonNode getAreasForImprovement() { return areasForImprovement; }
    public void setAreasForImprovement(JsonNode areasForImprovement) { this.areasForImprovement = areasForImprovement; }
    public JsonNode getActionableSuggestions() { return actionableSuggestions; }
    public void setActionableSuggestions(JsonNode actionableSuggestions) { this.actionableSuggestions = actionableSuggestions; }
    public JsonNode getUnavailableInformation() { return unavailableInformation; }
    public void setUnavailableInformation(JsonNode unavailableInformation) { this.unavailableInformation = unavailableInformation; }
    public JsonNode getSupportingEvidence() { return supportingEvidence; }
    public void setSupportingEvidence(JsonNode supportingEvidence) { this.supportingEvidence = supportingEvidence; }
    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }
    public String getDisclaimer() { return disclaimer; }
    public void setDisclaimer(String disclaimer) { this.disclaimer = disclaimer; }
    public String getLlmModel() { return llmModel; }
    public void setLlmModel(String llmModel) { this.llmModel = llmModel; }
}
