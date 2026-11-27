package com.hiresense.dto.application;

import com.hiresense.dto.auth.UserProfileResponse;
import com.hiresense.dto.resume.ResumeAnalysisResponseDto;
import com.hiresense.entity.ApplicationStatus;
import java.time.Instant;

public class ApplicationResponse {
    private Long id;
    private Long jobId;
    private String jobTitle;
    private String companyName;
    private String jobLocation;
    private Long candidateId;
    private String candidateName;
    private String candidateEmail;
    private Long resumeId;
    private String resumeTitle;
    private String resumeFileName;
    private Long latestAnalysisId;
    private Double compatibilityScore;
    private ApplicationStatus status;
    private String coverNote;
    private Instant appliedAt;
    private Instant updatedAt;
    private UserProfileResponse.CandidateProfileDto candidateProfile;
    private ResumeAnalysisResponseDto analysis;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getJobId() { return jobId; }
    public void setJobId(Long jobId) { this.jobId = jobId; }
    public String getJobTitle() { return jobTitle; }
    public void setJobTitle(String jobTitle) { this.jobTitle = jobTitle; }
    public String getCompanyName() { return companyName; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }
    public String getJobLocation() { return jobLocation; }
    public void setJobLocation(String jobLocation) { this.jobLocation = jobLocation; }
    public Long getCandidateId() { return candidateId; }
    public void setCandidateId(Long candidateId) { this.candidateId = candidateId; }
    public String getCandidateName() { return candidateName; }
    public void setCandidateName(String candidateName) { this.candidateName = candidateName; }
    public String getCandidateEmail() { return candidateEmail; }
    public void setCandidateEmail(String candidateEmail) { this.candidateEmail = candidateEmail; }
    public Long getResumeId() { return resumeId; }
    public void setResumeId(Long resumeId) { this.resumeId = resumeId; }
    public String getResumeTitle() { return resumeTitle; }
    public void setResumeTitle(String resumeTitle) { this.resumeTitle = resumeTitle; }
    public String getResumeFileName() { return resumeFileName; }
    public void setResumeFileName(String resumeFileName) { this.resumeFileName = resumeFileName; }
    public Long getLatestAnalysisId() { return latestAnalysisId; }
    public void setLatestAnalysisId(Long latestAnalysisId) { this.latestAnalysisId = latestAnalysisId; }
    public Double getCompatibilityScore() { return compatibilityScore; }
    public void setCompatibilityScore(Double compatibilityScore) { this.compatibilityScore = compatibilityScore; }
    public ApplicationStatus getStatus() { return status; }
    public void setStatus(ApplicationStatus status) { this.status = status; }
    public String getCoverNote() { return coverNote; }
    public void setCoverNote(String coverNote) { this.coverNote = coverNote; }
    public Instant getAppliedAt() { return appliedAt; }
    public void setAppliedAt(Instant appliedAt) { this.appliedAt = appliedAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
    public UserProfileResponse.CandidateProfileDto getCandidateProfile() { return candidateProfile; }
    public void setCandidateProfile(UserProfileResponse.CandidateProfileDto candidateProfile) { this.candidateProfile = candidateProfile; }
    public ResumeAnalysisResponseDto getAnalysis() { return analysis; }
    public void setAnalysis(ResumeAnalysisResponseDto analysis) { this.analysis = analysis; }
}
