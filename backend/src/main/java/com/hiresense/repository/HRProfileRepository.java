package com.hiresense.repository;

import com.hiresense.entity.HRProfile;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface HRProfileRepository extends JpaRepository<HRProfile, Long> {
    Optional<HRProfile> findByUserId(Long userId);
}
