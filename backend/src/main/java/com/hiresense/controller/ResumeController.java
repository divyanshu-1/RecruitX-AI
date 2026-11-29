package com.hiresense.controller;

import com.hiresense.dto.resume.AnalyzeResumeRequestDto;
import com.hiresense.dto.resume.ResumeAnalysisResponseDto;
import com.hiresense.dto.resume.ResumeResponse;
import com.hiresense.security.UserPrincipal;
import com.hiresense.service.AiClientService;
import com.hiresense.service.ResumeAnalysisService;
import com.hiresense.service.ResumeService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/resumes")
public class ResumeController {

    private final ResumeService resumeService;
    private final ResumeAnalysisService resumeAnalysisService;
    private final AiClientService aiClientService;

    public ResumeController(
        ResumeService resumeService,
        ResumeAnalysisService resumeAnalysisService,
        AiClientService aiClientService
    ) {
        this.resumeService = resumeService;
        this.resumeAnalysisService = resumeAnalysisService;
        this.aiClientService = aiClientService;
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ResumeResponse> uploadResume(
        @AuthenticationPrincipal UserPrincipal principal,
        @RequestParam("file") MultipartFile file,
        @RequestParam(value = "title", required = false) String title,
        @RequestParam(value = "parentResumeId", required = false) Long parentResumeId
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(resumeService.uploadResume(principal.getId(), file, title, parentResumeId));
    }

    @GetMapping("/my")
    public ResponseEntity<List<ResumeResponse>> getMyResumes(@AuthenticationPrincipal UserPrincipal principal) {
        aiClientService.warmUpAsync();
        return ResponseEntity.ok(resumeService.getMyResumes(principal.getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ResumeResponse> getResumeById(
        @PathVariable Long id,
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(resumeService.getResumeById(id, principal));
    }

    @GetMapping("/{id}/download")
    public ResponseEntity<Resource> downloadResume(
        @PathVariable Long id,
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        ResumeService.ResumeDownload download = resumeService.loadResumeDownload(id, principal);
        return ResponseEntity.ok()
            .contentType(MediaType.APPLICATION_PDF)
            .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + download.originalFileName().replace("\"", "") + "\"")
            .body(download.resource());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteResume(
        @PathVariable Long id,
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        resumeService.deleteResume(id, principal.getId());
        return ResponseEntity.ok(Map.of("message", "Resume and associated vectors deleted successfully."));
    }

    @PostMapping("/analyze")
    public ResponseEntity<ResumeAnalysisResponseDto> analyzeResume(
        @AuthenticationPrincipal UserPrincipal principal,
        @Valid @RequestBody AnalyzeResumeRequestDto request
    ) {
        return ResponseEntity.ok(
            resumeAnalysisService.analyzeForCandidate(
                principal.getId(),
                request.getResumeId(),
                request.getJobId(),
                request.isForceRefresh()
            )
        );
    }

    @GetMapping("/analyses/my")
    public ResponseEntity<List<ResumeAnalysisResponseDto>> getMyAnalyses(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(resumeAnalysisService.getMyAnalyses(principal.getId()));
    }

    @GetMapping("/analysis/{id}")
    public ResponseEntity<ResumeAnalysisResponseDto> getAnalysisById(
        @PathVariable Long id,
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(resumeAnalysisService.getAnalysisById(id, principal));
    }
}
