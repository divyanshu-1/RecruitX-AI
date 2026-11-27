package com.hiresense.service;

import com.hiresense.dto.application.ApplicationResponse;
import com.hiresense.dto.dashboard.CandidateDashboardResponse;
import com.hiresense.dto.dashboard.HrDashboardResponse;
import com.hiresense.dto.job.JobResponse;
import com.hiresense.entity.ApplicationStatus;
import com.hiresense.entity.JobStatus;
import com.hiresense.repository.ApplicationRepository;
import com.hiresense.repository.JobRepository;
import com.hiresense.repository.ResumeAnalysisRepository;
import com.hiresense.repository.ResumeRepository;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DashboardService {

    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final ResumeRepository resumeRepository;
    private final ResumeAnalysisRepository resumeAnalysisRepository;
    private final ApplicationService applicationService;
    private final JobService jobService;

    public DashboardService(
        ApplicationRepository applicationRepository,
        JobRepository jobRepository,
        ResumeRepository resumeRepository,
        ResumeAnalysisRepository resumeAnalysisRepository,
        ApplicationService applicationService,
        JobService jobService
    ) {
        this.applicationRepository = applicationRepository;
        this.jobRepository = jobRepository;
        this.resumeRepository = resumeRepository;
        this.resumeAnalysisRepository = resumeAnalysisRepository;
        this.applicationService = applicationService;
        this.jobService = jobService;
    }

    @Transactional(readOnly = true)
    public CandidateDashboardResponse getCandidateDashboard(Long candidateId) {
        CandidateDashboardResponse res = new CandidateDashboardResponse();
        res.setTotalApplications(applicationRepository.countByCandidateUserId(candidateId));
        res.setPendingApplications(applicationRepository.countByCandidateUserIdAndStatusIn(
            candidateId,
            List.of(ApplicationStatus.APPLIED, ApplicationStatus.UNDER_REVIEW, ApplicationStatus.INTERVIEW)
        ));
        res.setShortlistedApplications(applicationRepository.countByCandidateUserIdAndStatus(candidateId, ApplicationStatus.SHORTLISTED));
        res.setSelectedApplications(applicationRepository.countByCandidateUserIdAndStatus(candidateId, ApplicationStatus.SELECTED));
        res.setTotalResumes(resumeRepository.countByCandidateUserId(candidateId));
        res.setTotalAnalyses(resumeAnalysisRepository.findByCandidateUserIdOrderByCreatedAtDesc(candidateId).size());

        List<ApplicationResponse> recentApps = applicationRepository.findByCandidateUserIdOrderByAppliedAtDesc(candidateId)
            .stream()
            .limit(5)
            .map(a -> applicationService.toResponse(a, false))
            .toList();
        res.setRecentApplications(recentApps);

        List<JobResponse> recommended = jobRepository.findTop6ByStatusOrderByCreatedAtDesc(JobStatus.ACTIVE)
            .stream()
            .map(j -> jobService.toResponse(j, candidateId))
            .toList();
        res.setRecommendedJobs(recommended);
        return res;
    }

    @Transactional(readOnly = true)
    public HrDashboardResponse getHrDashboard(Long hrUserId) {
        HrDashboardResponse res = new HrDashboardResponse();
        res.setTotalJobs(jobRepository.countByHrUserId(hrUserId));
        res.setActiveJobs(jobRepository.countByHrUserIdAndStatus(hrUserId, JobStatus.ACTIVE));
        res.setTotalApplicants(applicationRepository.countByJobHrUserId(hrUserId));
        res.setShortlistedCount(applicationRepository.countByJobHrUserIdAndStatus(hrUserId, ApplicationStatus.SHORTLISTED));
        res.setInterviewCount(applicationRepository.countByJobHrUserIdAndStatus(hrUserId, ApplicationStatus.INTERVIEW));
        res.setSelectedCount(applicationRepository.countByJobHrUserIdAndStatus(hrUserId, ApplicationStatus.SELECTED));

        Map<String, Long> breakdown = new LinkedHashMap<>();
        for (ApplicationStatus st : ApplicationStatus.values()) {
            breakdown.put(st.name(), applicationRepository.countByJobHrUserIdAndStatus(hrUserId, st));
        }
        res.setStatusBreakdown(breakdown);

        List<JobResponse> recentJobs = jobRepository.findByHrUserIdOrderByCreatedAtDesc(hrUserId)
            .stream()
            .limit(5)
            .map(j -> jobService.toResponse(j, null))
            .toList();
        res.setRecentJobs(recentJobs);

        List<ApplicationResponse> recentApplicants = applicationRepository.findTop6ByJobHrUserIdOrderByAppliedAtDesc(hrUserId)
            .stream()
            .map(a -> applicationService.toResponse(a, false))
            .toList();
        res.setRecentApplicants(recentApplicants);
        return res;
    }
}
