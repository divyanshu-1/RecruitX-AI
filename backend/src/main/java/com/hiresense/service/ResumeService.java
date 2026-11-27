package com.hiresense.service;

import com.hiresense.dto.ai.AiProcessResponse;
import com.hiresense.dto.resume.ResumeResponse;
import com.hiresense.entity.Application;
import com.hiresense.entity.Resume;
import com.hiresense.entity.ResumeProcessingStatus;
import com.hiresense.entity.Role;
import com.hiresense.entity.User;
import com.hiresense.exception.BadRequestException;
import com.hiresense.exception.ConflictException;
import com.hiresense.exception.ForbiddenException;
import com.hiresense.exception.ResourceNotFoundException;
import com.hiresense.repository.ApplicationRepository;
import com.hiresense.repository.ResumeAnalysisRepository;
import com.hiresense.repository.ResumeRepository;
import com.hiresense.repository.UserRepository;
import com.hiresense.security.UserPrincipal;
import java.nio.file.Paths;
import java.util.List;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
public class ResumeService {

    private final ResumeRepository resumeRepository;
    private final UserRepository userRepository;
    private final ApplicationRepository applicationRepository;
    private final ResumeAnalysisRepository resumeAnalysisRepository;
    private final FileStorageService fileStorageService;
    private final AiClientService aiClientService;

    public ResumeService(
        ResumeRepository resumeRepository,
        UserRepository userRepository,
        ApplicationRepository applicationRepository,
        ResumeAnalysisRepository resumeAnalysisRepository,
        FileStorageService fileStorageService,
        AiClientService aiClientService
    ) {
        this.resumeRepository = resumeRepository;
        this.userRepository = userRepository;
        this.applicationRepository = applicationRepository;
        this.resumeAnalysisRepository = resumeAnalysisRepository;
        this.fileStorageService = fileStorageService;
        this.aiClientService = aiClientService;
    }

    @Transactional
    public ResumeResponse uploadResume(Long candidateId, MultipartFile file, String title, Long parentResumeId) {
        User candidate = userRepository.findById(candidateId)
            .orElseThrow(() -> new ResourceNotFoundException("Candidate user not found."));

        int version = 1;
        Long resolvedParentId = null;
        if (parentResumeId != null) {
            Resume parent = resumeRepository.findByIdAndCandidateUserId(parentResumeId, candidateId)
                .orElseThrow(() -> new ResourceNotFoundException("Parent resume not found."));
            version = parent.getVersion() + 1;
            resolvedParentId = parent.getId();
        }

        FileStorageService.StoredFileResult stored = fileStorageService.storePdf(file, candidateId);
        String effectiveTitle = (title != null && !title.isBlank())
            ? title.trim()
            : stored.originalFileName().replaceFirst("(?i)\\.pdf$", "");

        Resume resume = new Resume();
        resume.setCandidateUser(candidate);
        resume.setTitle(effectiveTitle);
        resume.setOriginalFileName(stored.originalFileName());
        resume.setStoredFileName(stored.storedFileName());
        resume.setFilePath(stored.filePath());
        resume.setFileSizeBytes(stored.sizeBytes());
        resume.setMimeType(stored.mimeType());
        resume.setVersion(version);
        resume.setParentResumeId(resolvedParentId);
        resume.setProcessingStatus(ResumeProcessingStatus.PROCESSING);
        resume.setVectorIndexed(false);
        resume = resumeRepository.save(resume);

        try {
            AiProcessResponse aiRes = aiClientService.processResumePdf(
                resume.getId(),
                candidateId,
                resume.getVersion(),
                Paths.get(stored.filePath())
            );
            resume.setPageCount(aiRes.getPageCount());
            resume.setChunkCount(aiRes.getChunkCount());
            resume.setExtractedTextPreview(aiRes.getExtractedTextPreview());
            resume.setVectorIndexed(true);
            resume.setProcessingStatus(ResumeProcessingStatus.INDEXED);
            resume.setProcessingError(null);
            resume = resumeRepository.save(resume);
            return toResponse(resume);
        } catch (RuntimeException ex) {
            // Clean up stored PDF and avoid leaving broken resume if AI extraction failed validation
            resume.setProcessingStatus(ResumeProcessingStatus.FAILED);
            resume.setProcessingError(ex.getMessage());
            resumeRepository.save(resume);
            throw ex;
        }
    }

    @Transactional(readOnly = true)
    public List<ResumeResponse> getMyResumes(Long candidateId) {
        return resumeRepository.findByCandidateUserIdOrderByCreatedAtDesc(candidateId)
            .stream()
            .map(this::toResponse)
            .toList();
    }

    @Transactional(readOnly = true)
    public ResumeResponse getResumeById(Long resumeId, UserPrincipal principal) {
        Resume resume = resumeRepository.findById(resumeId)
            .orElseThrow(() -> new ResourceNotFoundException("Resume not found."));
        verifyResumeAccess(resume, principal);
        return toResponse(resume);
    }

    @Transactional(readOnly = true)
    public ResumeDownload loadResumeDownload(Long resumeId, UserPrincipal principal) {
        Resume resume = resumeRepository.findById(resumeId)
            .orElseThrow(() -> new ResourceNotFoundException("Resume not found."));
        verifyResumeAccess(resume, principal);
        Resource resource = fileStorageService.loadAsResource(resume.getStoredFileName());
        return new ResumeDownload(resource, resume.getOriginalFileName());
    }

    @Transactional
    public void deleteResume(Long resumeId, Long candidateId) {
        Resume resume = resumeRepository.findByIdAndCandidateUserId(resumeId, candidateId)
            .orElseThrow(() -> new ResourceNotFoundException("Resume not found."));

        if (applicationRepository.existsByResumeId(resumeId)) {
            throw new ConflictException(
                "This resume is attached to one or more job applications and cannot be deleted. Upload a new version instead."
            );
        }

        resumeAnalysisRepository.deleteByResumeId(resumeId);
        aiClientService.deleteResumeVectors(resumeId, candidateId);
        fileStorageService.deleteStoredFile(resume.getStoredFileName());
        resumeRepository.delete(resume);
    }

    private void verifyResumeAccess(Resume resume, UserPrincipal principal) {
        if (principal.getRole() == Role.CANDIDATE) {
            if (!resume.getCandidateUser().getId().equals(principal.getId())) {
                throw new ForbiddenException("You can only access your own resumes.");
            }
            return;
        }
        if (principal.getRole() == Role.HR) {
            boolean hasApplicant = applicationRepository.existsByResumeIdAndJobHrUserId(resume.getId(), principal.getId());
            if (!hasApplicant) {
                throw new ForbiddenException("You can only view resumes submitted to your job postings.");
            }
            return;
        }
        throw new ForbiddenException("Access denied.");
    }

    public ResumeResponse toResponse(Resume r) {
        ResumeResponse dto = new ResumeResponse();
        dto.setId(r.getId());
        dto.setCandidateUserId(r.getCandidateUser().getId());
        dto.setTitle(r.getTitle());
        dto.setOriginalFileName(r.getOriginalFileName());
        dto.setFileSizeBytes(r.getFileSizeBytes());
        dto.setVersion(r.getVersion());
        dto.setParentResumeId(r.getParentResumeId());
        dto.setPageCount(r.getPageCount());
        dto.setChunkCount(r.getChunkCount());
        dto.setExtractedTextPreview(r.getExtractedTextPreview());
        dto.setVectorIndexed(r.isVectorIndexed());
        dto.setProcessingStatus(r.getProcessingStatus());
        dto.setProcessingError(r.getProcessingError());
        dto.setCreatedAt(r.getCreatedAt());
        dto.setUpdatedAt(r.getUpdatedAt());
        return dto;
    }

    public record ResumeDownload(Resource resource, String originalFileName) {}
}
