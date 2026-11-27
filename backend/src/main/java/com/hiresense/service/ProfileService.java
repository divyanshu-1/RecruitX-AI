package com.hiresense.service;

import com.hiresense.dto.auth.UpdateCandidateProfileRequest;
import com.hiresense.dto.auth.UpdateHrProfileRequest;
import com.hiresense.dto.auth.UserProfileResponse;
import com.hiresense.entity.CandidateProfile;
import com.hiresense.entity.HRProfile;
import com.hiresense.entity.Role;
import com.hiresense.entity.User;
import com.hiresense.exception.ForbiddenException;
import com.hiresense.exception.ResourceNotFoundException;
import com.hiresense.repository.CandidateProfileRepository;
import com.hiresense.repository.HRProfileRepository;
import com.hiresense.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProfileService {

    private final UserRepository userRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final HRProfileRepository hrProfileRepository;

    public ProfileService(
        UserRepository userRepository,
        CandidateProfileRepository candidateProfileRepository,
        HRProfileRepository hrProfileRepository
    ) {
        this.userRepository = userRepository;
        this.candidateProfileRepository = candidateProfileRepository;
        this.hrProfileRepository = hrProfileRepository;
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getCurrentUserProfile(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        UserProfileResponse response = new UserProfileResponse();
        response.setId(user.getId());
        response.setName(user.getName());
        response.setEmail(user.getEmail());
        response.setRole(user.getRole());
        response.setCreatedAt(user.getCreatedAt());

        if (user.getRole() == Role.CANDIDATE) {
            candidateProfileRepository.findByUserId(userId)
                .ifPresent(profile -> response.setCandidateProfile(toCandidateDto(profile)));
        } else if (user.getRole() == Role.HR) {
            hrProfileRepository.findByUserId(userId)
                .ifPresent(profile -> response.setHrProfile(toHrDto(profile)));
        }
        return response;
    }

    @Transactional
    public UserProfileResponse updateCandidateProfile(Long userId, UpdateCandidateProfileRequest req) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        if (user.getRole() != Role.CANDIDATE) {
            throw new ForbiddenException("Only candidates can update candidate profiles.");
        }
        user.setName(req.getName().trim());
        userRepository.save(user);

        CandidateProfile profile = candidateProfileRepository.findByUserId(userId)
            .orElseGet(() -> {
                CandidateProfile p = new CandidateProfile();
                p.setUser(user);
                return p;
            });
        profile.setHeadline(trimOrNull(req.getHeadline()));
        profile.setPhone(trimOrNull(req.getPhone()));
        profile.setLocation(trimOrNull(req.getLocation()));
        profile.setYearsOfExperience(req.getYearsOfExperience());
        profile.setSkillsSummary(trimOrNull(req.getSkillsSummary()));
        profile.setEducationSummary(trimOrNull(req.getEducationSummary()));
        profile.setPortfolioUrl(trimOrNull(req.getPortfolioUrl()));
        profile.setLinkedinUrl(trimOrNull(req.getLinkedinUrl()));
        profile.setBio(trimOrNull(req.getBio()));
        candidateProfileRepository.save(profile);

        return getCurrentUserProfile(userId);
    }

    @Transactional
    public UserProfileResponse updateHrProfile(Long userId, UpdateHrProfileRequest req) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        if (user.getRole() != Role.HR) {
            throw new ForbiddenException("Only HR users can update HR profiles.");
        }
        user.setName(req.getName().trim());
        userRepository.save(user);

        HRProfile profile = hrProfileRepository.findByUserId(userId)
            .orElseGet(() -> {
                HRProfile p = new HRProfile();
                p.setUser(user);
                return p;
            });
        profile.setCompanyName(req.getCompanyName().trim());
        profile.setDesignation(trimOrNull(req.getDesignation()));
        profile.setCompanyWebsite(trimOrNull(req.getCompanyWebsite()));
        profile.setCompanyLocation(trimOrNull(req.getCompanyLocation()));
        profile.setCompanyDescription(trimOrNull(req.getCompanyDescription()));
        profile.setPhone(trimOrNull(req.getPhone()));
        hrProfileRepository.save(profile);

        return getCurrentUserProfile(userId);
    }

    public UserProfileResponse.CandidateProfileDto toCandidateDto(CandidateProfile profile) {
        UserProfileResponse.CandidateProfileDto dto = new UserProfileResponse.CandidateProfileDto();
        dto.setHeadline(profile.getHeadline());
        dto.setPhone(profile.getPhone());
        dto.setLocation(profile.getLocation());
        dto.setYearsOfExperience(profile.getYearsOfExperience());
        dto.setSkillsSummary(profile.getSkillsSummary());
        dto.setEducationSummary(profile.getEducationSummary());
        dto.setPortfolioUrl(profile.getPortfolioUrl());
        dto.setLinkedinUrl(profile.getLinkedinUrl());
        dto.setBio(profile.getBio());
        return dto;
    }

    public UserProfileResponse.HrProfileDto toHrDto(HRProfile profile) {
        UserProfileResponse.HrProfileDto dto = new UserProfileResponse.HrProfileDto();
        dto.setCompanyName(profile.getCompanyName());
        dto.setDesignation(profile.getDesignation());
        dto.setCompanyWebsite(profile.getCompanyWebsite());
        dto.setCompanyLocation(profile.getCompanyLocation());
        dto.setCompanyDescription(profile.getCompanyDescription());
        dto.setPhone(profile.getPhone());
        return dto;
    }

    private String trimOrNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
