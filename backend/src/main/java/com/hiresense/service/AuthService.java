package com.hiresense.service;

import com.hiresense.dto.auth.AuthResponse;
import com.hiresense.dto.auth.LoginRequest;
import com.hiresense.dto.auth.RegisterRequest;
import com.hiresense.entity.CandidateProfile;
import com.hiresense.entity.HRProfile;
import com.hiresense.entity.Role;
import com.hiresense.entity.User;
import com.hiresense.exception.BadRequestException;
import com.hiresense.exception.ConflictException;
import com.hiresense.repository.CandidateProfileRepository;
import com.hiresense.repository.HRProfileRepository;
import com.hiresense.repository.UserRepository;
import com.hiresense.security.JwtService;
import com.hiresense.security.UserPrincipal;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final HRProfileRepository hrProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthService(
        UserRepository userRepository,
        CandidateProfileRepository candidateProfileRepository,
        HRProfileRepository hrProfileRepository,
        PasswordEncoder passwordEncoder,
        AuthenticationManager authenticationManager,
        JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.candidateProfileRepository = candidateProfileRepository;
        this.hrProfileRepository = hrProfileRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ConflictException("An account with this email already exists.");
        }

        if (request.getRole() == Role.HR && (request.getCompanyName() == null || request.getCompanyName().isBlank())) {
            throw new BadRequestException("Company name is required for HR registration.");
        }

        User user = new User();
        user.setName(request.getName().trim());
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole());
        user.setActive(true);
        user = userRepository.save(user);

        String companyName = null;
        if (request.getRole() == Role.CANDIDATE) {
            CandidateProfile profile = new CandidateProfile();
            profile.setUser(user);
            candidateProfileRepository.save(profile);
        } else {
            HRProfile hrProfile = new HRProfile();
            hrProfile.setUser(user);
            companyName = request.getCompanyName().trim();
            hrProfile.setCompanyName(companyName);
            hrProfileRepository.save(hrProfile);
        }

        UserPrincipal principal = new UserPrincipal(user);
        String token = jwtService.generateToken(principal);
        return new AuthResponse(token, user.getId(), user.getName(), user.getEmail(), user.getRole(), companyName);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        var auth = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(normalizedEmail, request.getPassword())
        );
        UserPrincipal principal = (UserPrincipal) auth.getPrincipal();
        String token = jwtService.generateToken(principal);

        String companyName = null;
        if (principal.getRole() == Role.HR) {
            companyName = hrProfileRepository.findByUserId(principal.getId())
                .map(HRProfile::getCompanyName)
                .orElse(null);
        }

        return new AuthResponse(
            token,
            principal.getId(),
            principal.getName(),
            principal.getEmail(),
            principal.getRole(),
            companyName
        );
    }
}
