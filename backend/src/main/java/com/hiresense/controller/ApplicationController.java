package com.hiresense.controller;

import com.hiresense.dto.application.ApplicationResponse;
import com.hiresense.dto.application.ApplicationStatusHistoryResponse;
import com.hiresense.dto.application.ApplicationStatusUpdateRequest;
import com.hiresense.dto.application.ApplyJobRequest;
import com.hiresense.dto.resume.ResumeAnalysisResponseDto;
import com.hiresense.entity.ApplicationStatus;
import com.hiresense.security.UserPrincipal;
import com.hiresense.service.ApplicationService;
import com.hiresense.service.ResumeAnalysisService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class ApplicationController {

    private final ApplicationService applicationService;
    private final ResumeAnalysisService resumeAnalysisService;

    public ApplicationController(ApplicationService applicationService, ResumeAnalysisService resumeAnalysisService) {
        this.applicationService = applicationService;
        this.resumeAnalysisService = resumeAnalysisService;
    }

    @PostMapping("/applications")
    public ResponseEntity<ApplicationResponse> apply(
        @AuthenticationPrincipal UserPrincipal principal,
        @Valid @RequestBody ApplyJobRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(applicationService.applyToJob(principal.getId(), request));
    }

    @GetMapping("/applications/my")
    public ResponseEntity<List<ApplicationResponse>> getMyApplications(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(applicationService.getMyApplications(principal.getId()));
    }

    @GetMapping("/applications/{id}/history")
    public ResponseEntity<List<ApplicationStatusHistoryResponse>> getApplicationHistory(
        @PathVariable Long id,
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(applicationService.getApplicationHistory(id, principal));
    }

    @GetMapping("/hr/jobs/{jobId}/applicants")
    public ResponseEntity<List<ApplicationResponse>> getApplicantsForJob(
        @PathVariable Long jobId,
        @RequestParam(required = false) ApplicationStatus status,
        @RequestParam(required = false) Double minScore,
        @RequestParam(required = false) String search,
        @RequestParam(defaultValue = "score") String sortBy,
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(
            applicationService.getApplicantsForJob(principal.getId(), jobId, status, minScore, search, sortBy)
        );
    }

    @GetMapping("/hr/applications/{applicationId}")
    public ResponseEntity<ApplicationResponse> getApplicantDetails(
        @PathVariable Long applicationId,
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(applicationService.getApplicantDetailsForHr(principal.getId(), applicationId));
    }

    @PatchMapping("/hr/applications/{applicationId}/status")
    public ResponseEntity<ApplicationResponse> updateApplicationStatus(
        @PathVariable Long applicationId,
        @Valid @RequestBody ApplicationStatusUpdateRequest request,
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(applicationService.updateApplicationStatus(principal.getId(), applicationId, request));
    }

    @PostMapping("/hr/applications/{applicationId}/analyze")
    public ResponseEntity<ResumeAnalysisResponseDto> analyzeApplicantForHr(
        @PathVariable Long applicationId,
        @RequestParam(defaultValue = "false") boolean forceRefresh,
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(
            resumeAnalysisService.analyzeForHrApplication(principal.getId(), applicationId, forceRefresh)
        );
    }
}
