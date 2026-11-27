package com.hiresense.repository;

import com.hiresense.entity.ResumeAnalysis;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ResumeAnalysisRepository extends JpaRepository<ResumeAnalysis, Long> {
    Optional<ResumeAnalysis> findFirstByResumeIdAndJobIdAndResumeVersionAndJobVersionOrderByCreatedAtDesc(
        Long resumeId,
        Long jobId,
        Integer resumeVersion,
        Integer jobVersion
    );

    Optional<ResumeAnalysis> findFirstByResumeIdAndJobIdOrderByCreatedAtDesc(Long resumeId, Long jobId);

    List<ResumeAnalysis> findByCandidateUserIdOrderByCreatedAtDesc(Long candidateUserId);

    void deleteByResumeId(Long resumeId);
}
