package com.hiresense.repository;

import com.hiresense.entity.Application;
import com.hiresense.entity.ApplicationStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ApplicationRepository extends JpaRepository<Application, Long>, JpaSpecificationExecutor<Application> {
    boolean existsByCandidateUserIdAndJobId(Long candidateUserId, Long jobId);
    Optional<Application> findByCandidateUserIdAndJobId(Long candidateUserId, Long jobId);
    List<Application> findByCandidateUserIdOrderByAppliedAtDesc(Long candidateUserId);
    Page<Application> findByCandidateUserIdOrderByAppliedAtDesc(Long candidateUserId, Pageable pageable);
    long countByCandidateUserId(Long candidateUserId);
    long countByCandidateUserIdAndStatus(Long candidateUserId, ApplicationStatus status);
    long countByCandidateUserIdAndStatusIn(Long candidateUserId, List<ApplicationStatus> statuses);

    long countByJobId(Long jobId);
    long countByJobHrUserId(Long hrUserId);
    long countByJobHrUserIdAndStatus(Long hrUserId, ApplicationStatus status);

    @Query("SELECT COUNT(a) > 0 FROM Application a WHERE a.resume.id = :resumeId")
    boolean existsByResumeId(@Param("resumeId") Long resumeId);

    @Query("SELECT COUNT(a) > 0 FROM Application a WHERE a.resume.id = :resumeId AND a.job.hrUser.id = :hrUserId")
    boolean existsByResumeIdAndJobHrUserId(@Param("resumeId") Long resumeId, @Param("hrUserId") Long hrUserId);

    @Query("SELECT COUNT(a) > 0 FROM Application a WHERE a.latestAnalysis.id = :analysisId AND a.job.hrUser.id = :hrUserId")
    boolean existsByAnalysisIdAndJobHrUserId(@Param("analysisId") Long analysisId, @Param("hrUserId") Long hrUserId);

    List<Application> findByJobIdAndJobHrUserIdOrderByCompatibilityScoreDescAppliedAtDesc(Long jobId, Long hrUserId);
    Optional<Application> findByIdAndJobHrUserId(Long id, Long hrUserId);
    List<Application> findTop6ByJobHrUserIdOrderByAppliedAtDesc(Long hrUserId);
    List<Application> findByResumeId(Long resumeId);
}
