package com.hiresense.dto.dashboard;

import com.hiresense.dto.application.ApplicationResponse;
import com.hiresense.dto.job.JobResponse;
import java.util.List;

public class CandidateDashboardResponse {
    private long totalApplications;
    private long pendingApplications;
    private long shortlistedApplications;
    private long selectedApplications;
    private long totalResumes;
    private long totalAnalyses;
    private List<ApplicationResponse> recentApplications;
    private List<JobResponse> recommendedJobs;

    public long getTotalApplications() { return totalApplications; }
    public void setTotalApplications(long totalApplications) { this.totalApplications = totalApplications; }
    public long getPendingApplications() { return pendingApplications; }
    public void setPendingApplications(long pendingApplications) { this.pendingApplications = pendingApplications; }
    public long getShortlistedApplications() { return shortlistedApplications; }
    public void setShortlistedApplications(long shortlistedApplications) { this.shortlistedApplications = shortlistedApplications; }
    public long getSelectedApplications() { return selectedApplications; }
    public void setSelectedApplications(long selectedApplications) { this.selectedApplications = selectedApplications; }
    public long getTotalResumes() { return totalResumes; }
    public void setTotalResumes(long totalResumes) { this.totalResumes = totalResumes; }
    public long getTotalAnalyses() { return totalAnalyses; }
    public void setTotalAnalyses(long totalAnalyses) { this.totalAnalyses = totalAnalyses; }
    public List<ApplicationResponse> getRecentApplications() { return recentApplications; }
    public void setRecentApplications(List<ApplicationResponse> recentApplications) { this.recentApplications = recentApplications; }
    public List<JobResponse> getRecommendedJobs() { return recommendedJobs; }
    public void setRecommendedJobs(List<JobResponse> recommendedJobs) { this.recommendedJobs = recommendedJobs; }
}
