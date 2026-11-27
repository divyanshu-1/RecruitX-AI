package com.hiresense.dto.ai;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public class AiAnalyzeRequest {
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

    @JsonProperty("job_title")
    private String jobTitle;

    @JsonProperty("company_name")
    private String companyName;

    @JsonProperty("job_description")
    private String jobDescription;

    private String responsibilities;
    private String qualifications;

    @JsonProperty("experience_required")
    private String experienceRequired;

    @JsonProperty("min_experience_years")
    private Integer minExperienceYears;

    @JsonProperty("required_skills")
    private List<String> requiredSkills;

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
    public String getJobTitle() { return jobTitle; }
    public void setJobTitle(String jobTitle) { this.jobTitle = jobTitle; }
    public String getCompanyName() { return companyName; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }
    public String getJobDescription() { return jobDescription; }
    public void setJobDescription(String jobDescription) { this.jobDescription = jobDescription; }
    public String getResponsibilities() { return responsibilities; }
    public void setResponsibilities(String responsibilities) { this.responsibilities = responsibilities; }
    public String getQualifications() { return qualifications; }
    public void setQualifications(String qualifications) { this.qualifications = qualifications; }
    public String getExperienceRequired() { return experienceRequired; }
    public void setExperienceRequired(String experienceRequired) { this.experienceRequired = experienceRequired; }
    public Integer getMinExperienceYears() { return minExperienceYears; }
    public void setMinExperienceYears(Integer minExperienceYears) { this.minExperienceYears = minExperienceYears; }
    public List<String> getRequiredSkills() { return requiredSkills; }
    public void setRequiredSkills(List<String> requiredSkills) { this.requiredSkills = requiredSkills; }
}
