package com.hiresense.controller;

import com.hiresense.dto.auth.UpdateCandidateProfileRequest;
import com.hiresense.dto.auth.UpdateHrProfileRequest;
import com.hiresense.dto.auth.UserProfileResponse;
import com.hiresense.security.UserPrincipal;
import com.hiresense.service.ProfileService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    private final ProfileService profileService;

    public ProfileController(ProfileService profileService) {
        this.profileService = profileService;
    }

    @GetMapping
    public ResponseEntity<UserProfileResponse> getProfile(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(profileService.getCurrentUserProfile(principal.getId()));
    }

    @PutMapping("/candidate")
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<UserProfileResponse> updateCandidateProfile(
        @AuthenticationPrincipal UserPrincipal principal,
        @Valid @RequestBody UpdateCandidateProfileRequest request
    ) {
        return ResponseEntity.ok(profileService.updateCandidateProfile(principal.getId(), request));
    }

    @PutMapping("/hr")
    @PreAuthorize("hasRole('HR')")
    public ResponseEntity<UserProfileResponse> updateHrProfile(
        @AuthenticationPrincipal UserPrincipal principal,
        @Valid @RequestBody UpdateHrProfileRequest request
    ) {
        return ResponseEntity.ok(profileService.updateHrProfile(principal.getId(), request));
    }
}
