package com.hiresense.controller;

import com.hiresense.dto.common.PagedResponse;
import com.hiresense.dto.job.JobRequest;
import com.hiresense.dto.job.JobResponse;
import com.hiresense.dto.job.JobStatusUpdateRequest;
import com.hiresense.entity.EmploymentType;
import com.hiresense.entity.Role;
import com.hiresense.security.UserPrincipal;
import com.hiresense.service.AiClientService;
import com.hiresense.service.JobService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class JobController {

    private final JobService jobService;
    private final AiClientService aiClientService;

    public JobController(JobService jobService, AiClientService aiClientService) {
        this.jobService = jobService;
        this.aiClientService = aiClientService;
    }

    @GetMapping("/jobs")
    public ResponseEntity<PagedResponse<JobResponse>> listPublicJobs(
        @RequestParam(required = false) String q,
        @RequestParam(required = false) String location,
        @RequestParam(required = false) String skill,
        @RequestParam(required = false) EmploymentType employmentType,
        @RequestParam(required = false) Integer maxExperience,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "12") int size,
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        aiClientService.warmUpAsync();
        Long candidateId = (principal != null && principal.getRole() == Role.CANDIDATE) ? principal.getId() : null;
        return ResponseEntity.ok(
            jobService.searchPublicJobs(q, location, skill, employmentType, maxExperience, page, size, candidateId)
        );
    }

    @GetMapping("/jobs/{id}")
    public ResponseEntity<JobResponse> getJobById(
        @PathVariable Long id,
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        Long candidateId = (principal != null && principal.getRole() == Role.CANDIDATE) ? principal.getId() : null;
        return ResponseEntity.ok(jobService.getPublicJobById(id, candidateId));
    }

    @GetMapping("/hr/jobs")
    public ResponseEntity<PagedResponse<JobResponse>> getHrJobs(
        @AuthenticationPrincipal UserPrincipal principal,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(jobService.getHrJobs(principal.getId(), page, size));
    }

    @PostMapping("/hr/jobs")
    public ResponseEntity<JobResponse> createJob(
        @AuthenticationPrincipal UserPrincipal principal,
        @Valid @RequestBody JobRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(jobService.createJob(principal.getId(), request));
    }

    @PutMapping("/hr/jobs/{id}")
    public ResponseEntity<JobResponse> updateJob(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long id,
        @Valid @RequestBody JobRequest request
    ) {
        return ResponseEntity.ok(jobService.updateJob(principal.getId(), id, request));
    }

    @PatchMapping("/hr/jobs/{id}/status")
    public ResponseEntity<JobResponse> updateJobStatus(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long id,
        @Valid @RequestBody JobStatusUpdateRequest request
    ) {
        return ResponseEntity.ok(jobService.updateJobStatus(principal.getId(), id, request.getStatus()));
    }
}
