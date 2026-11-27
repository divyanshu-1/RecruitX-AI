package com.hiresense.dto.dashboard;

import com.hiresense.dto.application.ApplicationResponse;
import com.hiresense.dto.job.JobResponse;
import java.util.List;
import java.util.Map;

public class HrDashboardResponse {
    private long totalJobs;
    private long activeJobs;
    private long totalApplicants;
    private long shortlistedCount;
    private long interviewCount;
    private long selectedCount;
    private Map<String, Long> statusBreakdown;
    private List<JobResponse> recentJobs;
    private List<ApplicationResponse> recentApplicants;

    public long getTotalJobs() { return totalJobs; }
    public void setTotalJobs(long totalJobs) { this.totalJobs = totalJobs; }
    public long getActiveJobs() { return activeJobs; }
    public void setActiveJobs(long activeJobs) { this.activeJobs = activeJobs; }
    public long getTotalApplicants() { return totalApplicants; }
    public void setTotalApplicants(long totalApplicants) { this.totalApplicants = totalApplicants; }
    public long getShortlistedCount() { return shortlistedCount; }
    public void setShortlistedCount(long shortlistedCount) { this.shortlistedCount = shortlistedCount; }
    public long getInterviewCount() { return interviewCount; }
    public void setInterviewCount(long interviewCount) { this.interviewCount = interviewCount; }
    public long getSelectedCount() { return selectedCount; }
    public void setSelectedCount(long selectedCount) { this.selectedCount = selectedCount; }
    public Map<String, Long> getStatusBreakdown() { return statusBreakdown; }
    public void setStatusBreakdown(Map<String, Long> statusBreakdown) { this.statusBreakdown = statusBreakdown; }
    public List<JobResponse> getRecentJobs() { return recentJobs; }
    public void setRecentJobs(List<JobResponse> recentJobs) { this.recentJobs = recentJobs; }
    public List<ApplicationResponse> getRecentApplicants() { return recentApplicants; }
    public void setRecentApplicants(List<ApplicationResponse> recentApplicants) { this.recentApplicants = recentApplicants; }
}
