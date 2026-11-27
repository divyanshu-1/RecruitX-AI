package com.hiresense.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.hiresense.dto.ai.AiAnalyzeRequest;
import com.hiresense.dto.ai.AiAnalyzeResponse;
import com.hiresense.dto.resume.ResumeAnalysisResponseDto;
import com.hiresense.entity.Application;
import com.hiresense.entity.Job;
import com.hiresense.entity.Resume;
import com.hiresense.entity.ResumeAnalysis;
import com.hiresense.entity.ResumeProcessingStatus;
import com.hiresense.entity.Role;
import com.hiresense.exception.BadRequestException;
import com.hiresense.exception.ForbiddenException;
import com.hiresense.exception.ResourceNotFoundException;
import com.hiresense.repository.ApplicationRepository;
import com.hiresense.repository.JobRepository;
import com.hiresense.repository.ResumeAnalysisRepository;
import com.hiresense.repository.ResumeRepository;
import com.hiresense.security.UserPrincipal;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ResumeAnalysisService {

    private final ResumeAnalysisRepository analysisRepository;
    private final ResumeRepository resumeRepository;
    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;
    private final JobService jobService;
    private final AiClientService aiClientService;
    private final ObjectMapper objectMapper;

    public ResumeAnalysisService(
        ResumeAnalysisRepository analysisRepository,
        ResumeRepository resumeRepository,
        JobRepository jobRepository,
        ApplicationRepository applicationRepository,
        JobService jobService,
        AiClientService aiClientService,
        ObjectMapper objectMapper
    ) {
        this.analysisRepository = analysisRepository;
        this.resumeRepository = resumeRepository;
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
        this.jobService = jobService;
        this.aiClientService = aiClientService;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public ResumeAnalysisResponseDto analyzeForCandidate(Long candidateId, Long resumeId, Long jobId, boolean forceRefresh) {
        Resume resume = resumeRepository.findByIdAndCandidateUserId(resumeId, candidateId)
            .orElseThrow(() -> new ResourceNotFoundException("Resume not found or does not belong to you."));
        Job job = jobRepository.findById(jobId)
            .orElseThrow(() -> new ResourceNotFoundException("Job not found."));
        return runOrReturnCached(resume, job, forceRefresh);
    }

    @Transactional
    public ResumeAnalysisResponseDto analyzeForHrApplication(Long hrUserId, Long applicationId, boolean forceRefresh) {
        Application app = applicationRepository.findByIdAndJobHrUserId(applicationId, hrUserId)
            .orElseThrow(() -> new ResourceNotFoundException("Application not found for your job postings."));
        return runOrReturnCached(app.getResume(), app.getJob(), forceRefresh);
    }

    @Transactional(readOnly = true)
    public List<ResumeAnalysisResponseDto> getMyAnalyses(Long candidateId) {
        return analysisRepository.findByCandidateUserIdOrderByCreatedAtDesc(candidateId)
            .stream()
            .map(a -> toDto(a, false))
            .toList();
    }

    @Transactional(readOnly = true)
    public ResumeAnalysisResponseDto getAnalysisById(Long analysisId, UserPrincipal principal) {
        ResumeAnalysis analysis = analysisRepository.findById(analysisId)
            .orElseThrow(() -> new ResourceNotFoundException("Analysis report not found."));

        if (principal.getRole() == Role.CANDIDATE) {
            if (!analysis.getCandidateUser().getId().equals(principal.getId())) {
                throw new ForbiddenException("You can only view your own resume analyses.");
            }
        } else if (principal.getRole() == Role.HR) {
            boolean ownsJob = analysis.getJob().getHrUser().getId().equals(principal.getId());
            boolean linkedToApp = applicationRepository.existsByAnalysisIdAndJobHrUserId(analysisId, principal.getId());
            if (!ownsJob && !linkedToApp) {
                throw new ForbiddenException("You can only view analyses for applicants to your jobs.");
            }
        }
        return toDto(analysis, false);
    }

    private ResumeAnalysisResponseDto runOrReturnCached(Resume resume, Job job, boolean forceRefresh) {
        if (!resume.isVectorIndexed() || resume.getProcessingStatus() != ResumeProcessingStatus.INDEXED) {
            throw new BadRequestException("Resume has not been successfully indexed in the vector store yet.");
        }

        if (!forceRefresh) {
            Optional<ResumeAnalysis> cached = analysisRepository
                .findFirstByResumeIdAndJobIdAndResumeVersionAndJobVersionOrderByCreatedAtDesc(
                    resume.getId(),
                    job.getId(),
                    resume.getVersion(),
                    job.getVersion()
                );
            if (cached.isPresent()) {
                ResumeAnalysis existing = cached.get();
                syncApplicationScore(resume.getCandidateUser().getId(), job.getId(), existing);
                return toDto(existing, true);
            }
        }

        AiAnalyzeRequest aiReq = new AiAnalyzeRequest();
        aiReq.setResumeId(resume.getId());
        aiReq.setCandidateId(resume.getCandidateUser().getId());
        aiReq.setResumeVersion(resume.getVersion());
        aiReq.setJobId(job.getId());
        aiReq.setJobVersion(job.getVersion());
        aiReq.setJobTitle(job.getTitle());
        aiReq.setCompanyName(job.getCompanyName());
        aiReq.setJobDescription(job.getDescription());
        aiReq.setResponsibilities(job.getResponsibilities());
        aiReq.setQualifications(job.getQualifications());
        aiReq.setExperienceRequired(job.getExperienceRequired());
        aiReq.setMinExperienceYears(job.getMinExperienceYears());
        aiReq.setRequiredSkills(jobService.parseSkillsJson(job.getRequiredSkillsJson()));

        AiAnalyzeResponse aiRes = aiClientService.analyzeResumeForJob(aiReq);

        ResumeAnalysis entity = new ResumeAnalysis();
        entity.setCandidateUser(resume.getCandidateUser());
        entity.setResume(resume);
        entity.setJob(job);
        entity.setResumeVersion(resume.getVersion());
        entity.setJobVersion(job.getVersion());
        entity.setConfigHash(aiRes.getConfigHash() != null ? aiRes.getConfigHash() : "default");
        entity.setOverallScore(aiRes.getOverallScore());
        entity.setSkillsScore(aiRes.getSkillsScore());
        entity.setExperienceScore(aiRes.getExperienceScore());
        entity.setEducationScore(aiRes.getEducationScore());
        entity.setProjectsScore(aiRes.getProjectsScore());
        entity.setScoreExplanation(aiRes.getScoreExplanation());
        entity.setMatchingSkillsJson(writeNode(aiRes.getMatchingSkills()));
        entity.setPartialSkillsJson(writeNode(aiRes.getPartialSkills()));
        entity.setMissingSkillsJson(writeNode(aiRes.getMissingSkills()));
        entity.setRelevantExperienceJson(writeNode(aiRes.getRelevantExperience()));
        entity.setEducationRelevanceJson(writeNode(aiRes.getEducationRelevance()));
        entity.setProjectRelevanceJson(writeNode(aiRes.getProjectRelevance()));
        entity.setStrengthsJson(writeNode(aiRes.getStrengths()));
        entity.setImprovementsJson(writeNode(aiRes.getAreasForImprovement()));
        entity.setSuggestionsJson(writeNode(aiRes.getActionableSuggestions()));
        entity.setUnavailableInfoJson(writeNode(aiRes.getUnavailableInformation()));
        entity.setEvidenceJson(writeNode(aiRes.getSupportingEvidence()));
        entity.setSummary(aiRes.getSummary());
        entity.setDisclaimer(aiRes.getDisclaimer());
        entity.setLlmModel(aiRes.getLlmModel());

        entity = analysisRepository.save(entity);
        syncApplicationScore(resume.getCandidateUser().getId(), job.getId(), entity);
        return toDto(entity, false);
    }

    private void syncApplicationScore(Long candidateId, Long jobId, ResumeAnalysis analysis) {
        applicationRepository.findByCandidateUserIdAndJobId(candidateId, jobId).ifPresent(app -> {
            app.setLatestAnalysis(analysis);
            app.setCompatibilityScore(analysis.getOverallScore());
            applicationRepository.save(app);
        });
    }

    public ResumeAnalysisResponseDto toDto(ResumeAnalysis entity, boolean cached) {
        ResumeAnalysisResponseDto dto = new ResumeAnalysisResponseDto();
        dto.setId(entity.getId());
        dto.setResumeId(entity.getResume().getId());
        dto.setResumeTitle(entity.getResume().getTitle());
        dto.setResumeVersion(entity.getResumeVersion());
        dto.setJobId(entity.getJob().getId());
        dto.setJobTitle(entity.getJob().getTitle());
        dto.setCompanyName(entity.getJob().getCompanyName());
        dto.setJobVersion(entity.getJobVersion());
        dto.setOverallScore(entity.getOverallScore());
        dto.setSkillsScore(entity.getSkillsScore());
        dto.setExperienceScore(entity.getExperienceScore());
        dto.setEducationScore(entity.getEducationScore());
        dto.setProjectsScore(entity.getProjectsScore());
        dto.setScoreExplanation(entity.getScoreExplanation());
        dto.setMatchingSkills(readNode(entity.getMatchingSkillsJson()));
        dto.setPartialSkills(readNode(entity.getPartialSkillsJson()));
        dto.setMissingSkills(readNode(entity.getMissingSkillsJson()));
        dto.setRelevantExperience(readNode(entity.getRelevantExperienceJson()));
        dto.setEducationRelevance(readNode(entity.getEducationRelevanceJson()));
        dto.setProjectRelevance(readNode(entity.getProjectRelevanceJson()));
        dto.setStrengths(readNode(entity.getStrengthsJson()));
        dto.setAreasForImprovement(readNode(entity.getImprovementsJson()));
        dto.setActionableSuggestions(readNode(entity.getSuggestionsJson()));
        dto.setUnavailableInformation(readNode(entity.getUnavailableInfoJson()));
        dto.setSupportingEvidence(readNode(entity.getEvidenceJson()));
        dto.setSummary(entity.getSummary());
        dto.setDisclaimer(entity.getDisclaimer());
        dto.setLlmModel(entity.getLlmModel());
        dto.setCached(cached);
        dto.setCreatedAt(entity.getCreatedAt());
        return dto;
    }

    private String writeNode(JsonNode node) {
        if (node == null) {
            return "[]";
        }
        try {
            return objectMapper.writeValueAsString(node);
        } catch (Exception ex) {
            return "[]";
        }
    }

    private JsonNode readNode(String json) {
        try {
            if (json == null || json.isBlank()) {
                return objectMapper.createArrayNode();
            }
            return objectMapper.readTree(json);
        } catch (Exception ex) {
            return objectMapper.createArrayNode();
        }
    }
}
