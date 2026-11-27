package com.hiresense.repository;

import com.hiresense.entity.Job;
import com.hiresense.entity.JobStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface JobRepository extends JpaRepository<Job, Long>, JpaSpecificationExecutor<Job> {
    Page<Job> findByHrUserIdOrderByCreatedAtDesc(Long hrUserId, Pageable pageable);
    List<Job> findByHrUserIdOrderByCreatedAtDesc(Long hrUserId);
    Optional<Job> findByIdAndHrUserId(Long id, Long hrUserId);
    long countByHrUserId(Long hrUserId);
    long countByHrUserIdAndStatus(Long hrUserId, JobStatus status);
    List<Job> findTop6ByStatusOrderByCreatedAtDesc(JobStatus status);
}
