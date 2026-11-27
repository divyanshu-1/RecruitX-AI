package com.hiresense.dto.auth;

import com.hiresense.entity.Role;
import java.time.Instant;

public class UserProfileResponse {
    private Long id;
    private String name;
    private String email;
    private Role role;
    private Instant createdAt;
    private CandidateProfileDto candidateProfile;
    private HrProfileDto hrProfile;

    public static class CandidateProfileDto {
        private String headline;
        private String phone;
        private String location;
        private Integer yearsOfExperience;
        private String skillsSummary;
        private String educationSummary;
        private String portfolioUrl;
        private String linkedinUrl;
        private String bio;

        public String getHeadline() { return headline; }
        public void setHeadline(String headline) { this.headline = headline; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public String getLocation() { return location; }
        public void setLocation(String location) { this.location = location; }
        public Integer getYearsOfExperience() { return yearsOfExperience; }
        public void setYearsOfExperience(Integer yearsOfExperience) { this.yearsOfExperience = yearsOfExperience; }
        public String getSkillsSummary() { return skillsSummary; }
        public void setSkillsSummary(String skillsSummary) { this.skillsSummary = skillsSummary; }
        public String getEducationSummary() { return educationSummary; }
        public void setEducationSummary(String educationSummary) { this.educationSummary = educationSummary; }
        public String getPortfolioUrl() { return portfolioUrl; }
        public void setPortfolioUrl(String portfolioUrl) { this.portfolioUrl = portfolioUrl; }
        public String getLinkedinUrl() { return linkedinUrl; }
        public void setLinkedinUrl(String linkedinUrl) { this.linkedinUrl = linkedinUrl; }
        public String getBio() { return bio; }
        public void setBio(String bio) { this.bio = bio; }
    }

    public static class HrProfileDto {
        private String companyName;
        private String designation;
        private String companyWebsite;
        private String companyLocation;
        private String companyDescription;
        private String phone;

        public String getCompanyName() { return companyName; }
        public void setCompanyName(String companyName) { this.companyName = companyName; }
        public String getDesignation() { return designation; }
        public void setDesignation(String designation) { this.designation = designation; }
        public String getCompanyWebsite() { return companyWebsite; }
        public void setCompanyWebsite(String companyWebsite) { this.companyWebsite = companyWebsite; }
        public String getCompanyLocation() { return companyLocation; }
        public void setCompanyLocation(String companyLocation) { this.companyLocation = companyLocation; }
        public String getCompanyDescription() { return companyDescription; }
        public void setCompanyDescription(String companyDescription) { this.companyDescription = companyDescription; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public CandidateProfileDto getCandidateProfile() { return candidateProfile; }
    public void setCandidateProfile(CandidateProfileDto candidateProfile) { this.candidateProfile = candidateProfile; }
    public HrProfileDto getHrProfile() { return hrProfile; }
    public void setHrProfile(HrProfileDto hrProfile) { this.hrProfile = hrProfile; }
}
