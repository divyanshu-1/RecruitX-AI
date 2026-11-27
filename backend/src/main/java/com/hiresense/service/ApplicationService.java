package com.hiresense.service;

import com.hiresense.dto.application.ApplicationResponse;
import com.hiresense.dto.application.ApplicationStatusHistoryResponse;
import com.hiresense.dto.application.ApplicationStatusUpdateRequest;
import com.hiresense.dto.application.ApplyJobRequest;
import com.hiresense.entity.Application;
import com.hiresense.entity.ApplicationStatus;
import com.hiresense.entity.ApplicationStatusHistory;
import com.hiresense.entity.Job;
import com.hiresense.entity.JobStatus;
import com.hiresense.entity.Resume;
import com.hiresense.entity.ResumeAnalysis;
import com.hiresense.entity.Role;
import com.hiresense.entity.User;
import com.hiresense.exception.BadRequestException;
import com.hiresense.exception.ConflictException;
import com.hiresense.exception.ForbiddenException;
import com.hiresense.exception.ResourceNotFoundException;
import com.hiresense.repository.ApplicationRepository;
import com.hiresense.repository.ApplicationStatusHistoryRepository;
import com.hiresense.repository.CandidateProfileRepository;
import com.hiresense.repository.JobRepository;
import com.hiresense.repository.ResumeAnalysisRepository;
import com.hiresense.repository.ResumeRepository;
import com.hiresense.repository.UserRepository;
import com.hiresense.security.UserPrincipal;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final ApplicationStatusHistoryRepository historyRepository;
    private final JobRepository jobRepository;
    private final ResumeRepository resumeRepository;
    private final ResumeAnalysisRepository analysisRepository;
    private final UserRepository userRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final ProfileService profileService;
    private final ResumeAnalysisService resumeAnalysisService;

    public ApplicationService(
        ApplicationRepository applicationRepository,
        ApplicationStatusHistoryRepository historyRepository,
        JobRepository jobRepository,
        ResumeRepository resumeRepository,
        ResumeAnalysisRepository analysisRepository,
        UserRepository userRepository,
        CandidateProfileRepository candidateProfileRepository,
        ProfileService profileService,
        ResumeAnalysisService resumeAnalysisService
    ) {
        this.applicationRepository = applicationRepository;
        this.historyRepository = historyRepository;
        this.jobRepository = jobRepository;
        this.resumeRepository = resumeRepository;
        this.analysisRepository = analysisRepository;
        this.userRepository = userRepository;
        this.candidateProfileRepository = candidateProfileRepository;
        this.profileService = profileService;
        this.resumeAnalysisService = resumeAnalysisService;
    }

    @Transactional
    public ApplicationResponse applyToJob(Long candidateId, ApplyJobRequest req) {
        User candidate = userRepository.findById(candidateId)
            .orElseThrow(() -> new ResourceNotFoundException("Candidate not found."));

        Job job = jobRepository.findById(req.getJobId())
            .orElseThrow(() -> new ResourceNotFoundException("Job not found."));

        if (job.getStatus() != JobStatus.ACTIVE) {
            throw new BadRequestException("This job posting is no longer accepting applications.");
        }
        if (job.getApplicationDeadline() != null && job.getApplicationDeadline().isBefore(LocalDate.now())) {
            throw new BadRequestException("The application deadline for this job has passed.");
        }

        if (applicationRepository.existsByCandidateUserIdAndJobId(candidateId, job.getId())) {
            throw new ConflictException("You have already applied for this job.");
        }

        Resume resume = resumeRepository.findByIdAndCandidateUserId(req.getResumeId(), candidateId)
            .orElseThrow(() -> new ResourceNotFoundException("Resume not found or does not belong to you."));

        Optional<ResumeAnalysis> latestAnalysis = analysisRepository
            .findFirstByResumeIdAndJobIdOrderByCreatedAtDesc(resume.getId(), job.getId());

        Application application = new Application();
        application.setCandidateUser(candidate);
        application.setJob(job);
        application.setResume(resume);
        application.setCoverNote(req.getCoverNote() != null && !req.getCoverNote().isBlank() ? req.getCoverNote().trim() : null);
        application.setStatus(ApplicationStatus.APPLIED);
        latestAnalysis.ifPresent(analysis -> {
            application.setLatestAnalysis(analysis);
            application.setCompatibilityScore(analysis.getOverallScore());
        });

        Application saved = applicationRepository.save(application);

        ApplicationStatusHistory history = new ApplicationStatusHistory();
        history.setApplication(saved);
        history.setPreviousStatus(null);
        history.setNewStatus(ApplicationStatus.APPLIED);
        history.setChangedByUser(candidate);
        history.setRemarks("Application submitted with resume: " + resume.getTitle());
        historyRepository.save(history);

        return toResponse(saved, false);
    }

    @Transactional(readOnly = true)
    public List<ApplicationResponse> getMyApplications(Long candidateId) {
        return applicationRepository.findByCandidateUserIdOrderByAppliedAtDesc(candidateId)
            .stream()
            .map(app -> toResponse(app, false))
            .toList();
    }

    @Transactional(readOnly = true)
    public List<ApplicationResponse> getApplicantsForJob(
        Long hrUserId,
        Long jobId,
        ApplicationStatus statusFilter,
        Double minScore,
        String search,
        String sortBy
    ) {
        jobRepository.findByIdAndHrUserId(jobId, hrUserId)
            .orElseThrow(() -> new ResourceNotFoundException("Job not found or you do not have access."));

        List<Application> applications = applicationRepository
            .findByJobIdAndJobHrUserIdOrderByCompatibilityScoreDescAppliedAtDesc(jobId, hrUserId);

        var stream = applications.stream();
        if (statusFilter != null) {
            stream = stream.filter(a -> a.getStatus() == statusFilter);
        }
        if (minScore != null) {
            stream = stream.filter(a -> a.getCompatibilityScore() != null && a.getCompatibilityScore() >= minScore);
        }
        if (search != null && !search.isBlank()) {
            String q = search.trim().toLowerCase();
            stream = stream.filter(a ->
                a.getCandidateUser().getName().toLowerCase().contains(q)
                || a.getCandidateUser().getEmail().toLowerCase().contains(q)
            );
        }

        if ("newest".equalsIgnoreCase(sortBy)) {
            stream = stream.sorted(Comparator.comparing(Application::getAppliedAt).reversed());
        } else if ("score".equalsIgnoreCase(sortBy)) {
            stream = stream.sorted(
                Comparator.comparing(Application::getCompatibilityScore, Comparator.nullsLast(Comparator.reverseOrder()))
                    .thenComparing(Application::getAppliedAt, Comparator.reverseOrder())
            );
        }

        return stream.map(app -> toResponse(app, true)).toList();
    }

    @Transactional(readOnly = true)
    public ApplicationResponse getApplicantDetailsForHr(Long hrUserId, Long applicationId) {
        Application app = applicationRepository.findByIdAndJobHrUserId(applicationId, hrUserId)
            .orElseThrow(() -> new ResourceNotFoundException("Application not found for your job postings."));
        return toResponse(app, true);
    }

    @Transactional
    public ApplicationResponse updateApplicationStatus(Long hrUserId, Long applicationId, ApplicationStatusUpdateRequest req) {
        Application app = applicationRepository.findByIdAndJobHrUserId(applicationId, hrUserId)
            .orElseThrow(() -> new ResourceNotFoundException("Application not found for your job postings."));

        User hrUser = userRepository.findById(hrUserId)
            .orElseThrow(() -> new ResourceNotFoundException("HR user not found."));

        ApplicationStatus previous = app.getStatus();
        app.setStatus(req.getStatus());
        Application saved = applicationRepository.save(app);

        ApplicationStatusHistory history = new ApplicationStatusHistory();
        history.setApplication(saved);
        history.setPreviousStatus(previous);
        history.setNewStatus(req.getStatus());
        history.setChangedByUser(hrUser);
        history.setRemarks(req.getRemarks() != null && !req.getRemarks().isBlank() ? req.getRemarks().trim() : null);
        historyRepository.save(history);

        return toResponse(saved, true);
    }

    @Transactional(readOnly = true)
    public List<ApplicationStatusHistoryResponse> getApplicationHistory(Long applicationId, UserPrincipal principal) {
        Application app = applicationRepository.findById(applicationId)
            .orElseThrow(() -> new ResourceNotFoundException("Application not found."));

        if (principal.getRole() == Role.CANDIDATE && !app.getCandidateUser().getId().equals(principal.getId())) {
            throw new ForbiddenException("You can only view history for your own applications.");
        }
        if (principal.getRole() == Role.HR && !app.getJob().getHrUser().getId().equals(principal.getId())) {
            throw new ForbiddenException("You can only view history for applicants to your own jobs.");
        }

        return historyRepository.findByApplicationIdOrderByChangedAtAsc(applicationId)
            .stream()
            .map(h -> {
                ApplicationStatusHistoryResponse dto = new ApplicationStatusHistoryResponse();
                dto.setId(h.getId());
                dto.setPreviousStatus(h.getPreviousStatus());
                dto.setNewStatus(h.getNewStatus());
                dto.setChangedByName(h.getChangedByUser().getName());
                dto.setChangedByRole(h.getChangedByUser().getRole().name());
                dto.setRemarks(h.getRemarks());
                dto.setChangedAt(h.getChangedAt());
                return dto;
            })
            .toList();
    }

    public ApplicationResponse toResponse(Application app, boolean includeDetails) {
        ApplicationResponse dto = new ApplicationResponse();
        dto.setId(app.getId());
        dto.setJobId(app.getJob().getId());
        dto.setJobTitle(app.getJob().getTitle());
        dto.setCompanyName(app.getJob().getCompanyName());
        dto.setJobLocation(app.getJob().getLocation());
        dto.setCandidateId(app.getCandidateUser().getId());
        dto.setCandidateName(app.getCandidateUser().getName());
        dto.setCandidateEmail(app.getCandidateUser().getEmail());
        dto.setResumeId(app.getResume().getId());
        dto.setResumeTitle(app.getResume().getTitle());
        dto.setResumeFileName(app.getResume().getOriginalFileName());
        dto.setLatestAnalysisId(app.getLatestAnalysis() != null ? app.getLatestAnalysis().getId() : null);
        dto.setCompatibilityScore(app.getCompatibilityScore());
        dto.setStatus(app.getStatus());
        dto.setCoverNote(app.getCoverNote());
        dto.setAppliedAt(app.getAppliedAt());
        dto.setUpdatedAt(app.getUpdatedAt());

        if (includeDetails) {
            candidateProfileRepository.findByUserId(app.getCandidateUser().getId())
                .ifPresent(profile -> dto.setCandidateProfile(profileService.toCandidateDto(profile)));
            if (app.getLatestAnalysis() != null) {
                dto.setAnalysis(resumeAnalysisService.toDto(app.getLatestAnalysis(), false));
            }
        }
        return dto;
    }
}
