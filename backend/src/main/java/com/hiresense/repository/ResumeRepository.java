package com.hiresense.repository;

import com.hiresense.entity.Resume;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ResumeRepository extends JpaRepository<Resume, Long> {
    List<Resume> findByCandidateUserIdOrderByCreatedAtDesc(Long candidateUserId);
    Optional<Resume> findByIdAndCandidateUserId(Long id, Long candidateUserId);
    long countByCandidateUserId(Long candidateUserId);
}
