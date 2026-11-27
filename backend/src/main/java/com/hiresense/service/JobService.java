package com.hiresense.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.hiresense.dto.common.PagedResponse;
import com.hiresense.dto.job.JobRequest;
import com.hiresense.dto.job.JobResponse;
import com.hiresense.entity.EmploymentType;
import com.hiresense.entity.HRProfile;
import com.hiresense.entity.Job;
import com.hiresense.entity.JobStatus;
import com.hiresense.entity.User;
import com.hiresense.exception.BadRequestException;
import com.hiresense.exception.ResourceNotFoundException;
import com.hiresense.repository.ApplicationRepository;
import com.hiresense.repository.HRProfileRepository;
import com.hiresense.repository.JobRepository;
import com.hiresense.repository.UserRepository;
import jakarta.persistence.criteria.Predicate;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class JobService {

    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final HRProfileRepository hrProfileRepository;
    private final ApplicationRepository applicationRepository;
    private final ObjectMapper objectMapper;

    public JobService(
        JobRepository jobRepository,
        UserRepository userRepository,
        HRProfileRepository hrProfileRepository,
        ApplicationRepository applicationRepository,
        ObjectMapper objectMapper
    ) {
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
        this.hrProfileRepository = hrProfileRepository;
        this.applicationRepository = applicationRepository;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public PagedResponse<JobResponse> searchPublicJobs(
        String query,
        String location,
        String skill,
        EmploymentType employmentType,
        Integer maxExperience,
        int page,
        int size,
        Long currentCandidateId
    ) {
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(50, Math.max(1, size)), Sort.by(Sort.Direction.DESC, "createdAt"));
        Specification<Job> spec = (root, cq, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("status"), JobStatus.ACTIVE));

            if (query != null && !query.isBlank()) {
                String pattern = "%" + query.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                    cb.like(cb.lower(root.get("title")), pattern),
                    cb.like(cb.lower(root.get("companyName")), pattern),
                    cb.like(cb.lower(root.get("description")), pattern)
                ));
            }
            if (location != null && !location.isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("location")), "%" + location.trim().toLowerCase() + "%"));
            }
            if (skill != null && !skill.isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("requiredSkillsJson")), "%" + skill.trim().toLowerCase() + "%"));
            }
            if (employmentType != null) {
                predicates.add(cb.equal(root.get("employmentType"), employmentType));
            }
            if (maxExperience != null && maxExperience >= 0) {
                predicates.add(cb.lessThanOrEqualTo(root.get("minExperienceYears"), maxExperience));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<Job> jobPage = jobRepository.findAll(spec, pageable);
        Page<JobResponse> mapped = jobPage.map(job -> toResponse(job, currentCandidateId));
        return PagedResponse.from(mapped);
    }

    @Transactional(readOnly = true)
    public JobResponse getPublicJobById(Long jobId, Long currentCandidateId) {
        Job job = jobRepository.findById(jobId)
            .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + jobId));
        return toResponse(job, currentCandidateId);
    }

    @Transactional(readOnly = true)
    public PagedResponse<JobResponse> getHrJobs(Long hrUserId, int page, int size) {
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(50, Math.max(1, size)));
        Page<Job> jobPage = jobRepository.findByHrUserIdOrderByCreatedAtDesc(hrUserId, pageable);
        return PagedResponse.from(jobPage.map(job -> toResponse(job, null)));
    }

    @Transactional
    public JobResponse createJob(Long hrUserId, JobRequest req) {
        User hrUser = userRepository.findById(hrUserId)
            .orElseThrow(() -> new ResourceNotFoundException("HR user not found."));

        String companyName = req.getCompanyName();
        if (companyName == null || companyName.isBlank()) {
            companyName = hrProfileRepository.findByUserId(hrUserId)
                .map(HRProfile::getCompanyName)
                .orElseThrow(() -> new BadRequestException("Company name is required."));
        }

        Job job = new Job();
        job.setHrUser(hrUser);
        applyRequestToJob(job, req, companyName.trim());
        job.setStatus(req.getStatus() != null ? req.getStatus() : JobStatus.ACTIVE);
        job.setVersion(1);
        job = jobRepository.save(job);
        return toResponse(job, null);
    }

    @Transactional
    public JobResponse updateJob(Long hrUserId, Long jobId, JobRequest req) {
        Job job = jobRepository.findByIdAndHrUserId(jobId, hrUserId)
            .orElseThrow(() -> new ResourceNotFoundException("Job not found or you do not have permission to edit it."));

        String companyName = (req.getCompanyName() != null && !req.getCompanyName().isBlank())
            ? req.getCompanyName().trim()
            : job.getCompanyName();

        applyRequestToJob(job, req, companyName);
        if (req.getStatus() != null) {
            job.setStatus(req.getStatus());
        }
        job.setVersion(job.getVersion() + 1);
        job = jobRepository.save(job);
        return toResponse(job, null);
    }

    @Transactional
    public JobResponse updateJobStatus(Long hrUserId, Long jobId, JobStatus status) {
        Job job = jobRepository.findByIdAndHrUserId(jobId, hrUserId)
            .orElseThrow(() -> new ResourceNotFoundException("Job not found or you do not have permission to update it."));
        job.setStatus(status);
        job = jobRepository.save(job);
        return toResponse(job, null);
    }

    private void applyRequestToJob(Job job, JobRequest req, String companyName) {
        job.setTitle(req.getTitle().trim());
        job.setCompanyName(companyName);
        job.setLocation(req.getLocation().trim());
        job.setEmploymentType(req.getEmploymentType());
        job.setExperienceRequired(req.getExperienceRequired().trim());
        job.setMinExperienceYears(req.getMinExperienceYears() != null ? req.getMinExperienceYears() : 0);
        job.setRequiredSkillsJson(writeSkillsJson(req.getRequiredSkills()));
        job.setDescription(req.getDescription().trim());
        job.setResponsibilities(trimOrNull(req.getResponsibilities()));
        job.setQualifications(trimOrNull(req.getQualifications()));
        job.setSalaryRange(trimOrNull(req.getSalaryRange()));
        job.setApplicationDeadline(req.getApplicationDeadline());
    }

    public JobResponse toResponse(Job job, Long currentCandidateId) {
        JobResponse res = new JobResponse();
        res.setId(job.getId());
        res.setHrUserId(job.getHrUser().getId());
        res.setHrName(job.getHrUser().getName());
        res.setTitle(job.getTitle());
        res.setCompanyName(job.getCompanyName());
        res.setLocation(job.getLocation());
        res.setEmploymentType(job.getEmploymentType());
        res.setExperienceRequired(job.getExperienceRequired());
        res.setMinExperienceYears(job.getMinExperienceYears());
        res.setRequiredSkills(parseSkillsJson(job.getRequiredSkillsJson()));
        res.setDescription(job.getDescription());
        res.setResponsibilities(job.getResponsibilities());
        res.setQualifications(job.getQualifications());
        res.setSalaryRange(job.getSalaryRange());
        res.setApplicationDeadline(job.getApplicationDeadline());
        res.setStatus(job.getStatus());
        res.setVersion(job.getVersion());
        res.setApplicantCount(applicationRepository.countByJobId(job.getId()));
        res.setAlreadyApplied(currentCandidateId != null && applicationRepository.existsByCandidateUserIdAndJobId(currentCandidateId, job.getId()));
        res.setCreatedAt(job.getCreatedAt());
        res.setUpdatedAt(job.getUpdatedAt());
        return res;
    }

    public List<String> parseSkillsJson(String json) {
        if (json == null || json.isBlank()) {
            return Collections.emptyList();
        }
        try {
            return objectMapper.readValue(json, new TypeReference<List<String>>() {});
        } catch (Exception ex) {
            return Collections.emptyList();
        }
    }

    private String writeSkillsJson(List<String> skills) {
        if (skills == null || skills.isEmpty()) {
            return "[]";
        }
        List<String> cleaned = skills.stream()
            .filter(s -> s != null && !s.isBlank())
            .map(String::trim)
            .distinct()
            .toList();
        try {
            return objectMapper.writeValueAsString(cleaned);
        } catch (Exception ex) {
            return "[]";
        }
    }

    private String trimOrNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
