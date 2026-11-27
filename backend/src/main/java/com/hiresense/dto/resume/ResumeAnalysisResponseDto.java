package com.hiresense.dto.resume;

import com.fasterxml.jackson.databind.JsonNode;
import java.time.Instant;

public class ResumeAnalysisResponseDto {
    private Long id;
    private Long resumeId;
    private String resumeTitle;
    private Integer resumeVersion;
    private Long jobId;
    private String jobTitle;
    private String companyName;
    private Integer jobVersion;
    private Double overallScore;
    private Double skillsScore;
    private Double experienceScore;
    private Double educationScore;
    private Double projectsScore;
    private String scoreExplanation;
    private JsonNode matchingSkills;
    private JsonNode partialSkills;
    private JsonNode missingSkills;
    private JsonNode relevantExperience;
    private JsonNode educationRelevance;
    private JsonNode projectRelevance;
    private JsonNode strengths;
    private JsonNode areasForImprovement;
    private JsonNode actionableSuggestions;
    private JsonNode unavailableInformation;
    private JsonNode supportingEvidence;
    private String summary;
    private String disclaimer;
    private String llmModel;
    private boolean cached;
    private Instant createdAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getResumeId() { return resumeId; }
    public void setResumeId(Long resumeId) { this.resumeId = resumeId; }
    public String getResumeTitle() { return resumeTitle; }
    public void setResumeTitle(String resumeTitle) { this.resumeTitle = resumeTitle; }
    public Integer getResumeVersion() { return resumeVersion; }
    public void setResumeVersion(Integer resumeVersion) { this.resumeVersion = resumeVersion; }
    public Long getJobId() { return jobId; }
    public void setJobId(Long jobId) { this.jobId = jobId; }
    public String getJobTitle() { return jobTitle; }
    public void setJobTitle(String jobTitle) { this.jobTitle = jobTitle; }
    public String getCompanyName() { return companyName; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }
    public Integer getJobVersion() { return jobVersion; }
    public void setJobVersion(Integer jobVersion) { this.jobVersion = jobVersion; }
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
    public boolean isCached() { return cached; }
    public void setCached(boolean cached) { this.cached = cached; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
