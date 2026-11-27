package com.hiresense.config;

import com.hiresense.entity.*;
import com.hiresense.repository.*;
import java.time.LocalDate;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final AppProperties appProperties;
    private final UserRepository userRepository;
    private final HRProfileRepository hrProfileRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final JobRepository jobRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(
        AppProperties appProperties,
        UserRepository userRepository,
        HRProfileRepository hrProfileRepository,
        CandidateProfileRepository candidateProfileRepository,
        JobRepository jobRepository,
        PasswordEncoder passwordEncoder
    ) {
        this.appProperties = appProperties;
        this.userRepository = userRepository;
        this.hrProfileRepository = hrProfileRepository;
        this.candidateProfileRepository = candidateProfileRepository;
        this.jobRepository = jobRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!appProperties.isSeedEnabled() || userRepository.count() > 0) {
            return;
        }

        log.info("Seeding initial RecruitX AI sample data...");

        User hrUser = new User();
        hrUser.setName("Ananya Sharma");
        hrUser.setEmail("hr@hiresense.ai");
        hrUser.setPasswordHash(passwordEncoder.encode("Password123!"));
        hrUser.setRole(Role.HR);
        hrUser = userRepository.save(hrUser);

        HRProfile hrProfile = new HRProfile();
        hrProfile.setUser(hrUser);
        hrProfile.setCompanyName("NovaCloud Systems");
        hrProfile.setDesignation("Lead Technical Recruiter");
        hrProfile.setCompanyLocation("Bengaluru, India");
        hrProfile.setCompanyWebsite("https://novacloud.example.com");
        hrProfile.setCompanyDescription("Cloud-native enterprise AI & distributed systems engineering organization.");
        hrProfileRepository.save(hrProfile);

        User candidateUser = new User();
        candidateUser.setName("Aarav Mehta");
        candidateUser.setEmail("candidate@hiresense.ai");
        candidateUser.setPasswordHash(passwordEncoder.encode("Password123!"));
        candidateUser.setRole(Role.CANDIDATE);
        candidateUser = userRepository.save(candidateUser);

        CandidateProfile candidateProfile = new CandidateProfile();
        candidateProfile.setUser(candidateUser);
        candidateProfile.setHeadline("Full-Stack Java & React Engineer");
        candidateProfile.setLocation("Pune, India");
        candidateProfile.setYearsOfExperience(2);
        candidateProfile.setSkillsSummary("Java, Spring Boot, React, TypeScript, MySQL, Docker, REST APIs");
        candidateProfile.setEducationSummary("B.Tech in Computer Science & Engineering");
        candidateProfile.setBio("Software engineer passionate about scalable microservices and applied AI systems.");
        candidateProfileRepository.save(candidateProfile);

        List<Job> sampleJobs = List.of(
            buildJob(
                hrUser,
                "Senior Java & Spring Boot Backend Engineer",
                "NovaCloud Systems",
                "Bengaluru, India (Hybrid)",
                EmploymentType.FULL_TIME,
                "3-5 years",
                3,
                "[\"Java\",\"Spring Boot\",\"MySQL\",\"Hibernate\",\"REST API\",\"Docker\",\"Microservices\",\"JWT\"]",
                "Design and scale high-throughput backend microservices powering our enterprise hiring and analytics suite.",
                "Architect RESTful APIs with Spring Boot; optimize MySQL queries and JPA entities; collaborate with AI engineers on Python service integration.",
                "Bachelor's degree in Computer Science or related field; strong production experience with Spring Security, MySQL, and containerization.",
                "₹18L - ₹28L / year",
                LocalDate.now().plusDays(30)
            ),
            buildJob(
                hrUser,
                "AI & RAG Systems Engineer (Python / FastAPI)",
                "NovaCloud Systems",
                "Remote",
                EmploymentType.REMOTE,
                "2-4 years",
                2,
                "[\"Python\",\"FastAPI\",\"RAG\",\"ChromaDB\",\"Sentence Transformers\",\"PyMuPDF\",\"Gemini API\",\"NLP\"]",
                "Build production Retrieval-Augmented Generation pipelines for document parsing, semantic retrieval, and grounded LLM evaluation.",
                "Develop FastAPI microservices; tune chunking and vector indexing in ChromaDB; design deterministic evaluation guardrails.",
                "Degree in CS/AI or equivalent experience; demonstrated projects with vector databases, embeddings, and LLM APIs.",
                "₹16L - ₹26L / year",
                LocalDate.now().plusDays(25)
            ),
            buildJob(
                hrUser,
                "Full-Stack Engineer (React + Spring Boot)",
                "NovaCloud Systems",
                "Pune, India",
                EmploymentType.FULL_TIME,
                "1-3 years",
                1,
                "[\"React\",\"Tailwind CSS\",\"Java\",\"Spring Boot\",\"MySQL\",\"Axios\",\"Git\"]",
                "Deliver clean, responsive SaaS interfaces in React and integrate them securely with Spring Boot REST APIs.",
                "Build reusable UI components; implement role-based dashboards and data visualizations; maintain clean API contracts.",
                "B.E./B.Tech in CS/IT; solid understanding of React hooks, Tailwind CSS, Spring Data JPA, and relational modeling.",
                "₹10L - ₹16L / year",
                LocalDate.now().plusDays(20)
            ),
            buildJob(
                hrUser,
                "Frontend React Developer",
                "NovaCloud Systems",
                "Hyderabad, India",
                EmploymentType.FULL_TIME,
                "1-2 years",
                1,
                "[\"React\",\"Vite\",\"Tailwind CSS\",\"JavaScript\",\"TypeScript\",\"REST API\"]",
                "Craft fast, accessible web dashboards with modern React, Vite, and Recharts for HR analytics workflows.",
                "Translate product wireframes into responsive components; optimize bundle performance; handle error and loading states cleanly.",
                "Strong grasp of modern ES6+, React Router, state management, and responsive CSS architecture.",
                "₹8L - ₹14L / year",
                LocalDate.now().plusDays(35)
            ),
            buildJob(
                hrUser,
                "Software Engineering Intern (AI & Backend)",
                "NovaCloud Systems",
                "Bengaluru, India",
                EmploymentType.INTERNSHIP,
                "0-1 years",
                0,
                "[\"Java\",\"Python\",\"SQL\",\"Git\",\"REST API\"]",
                "Join our engineering team for a 6-month internship building internal developer tooling and AI evaluation pipelines.",
                "Assist with backend endpoints, write automated integration tests, and benchmark retrieval quality.",
                "Final-year B.Tech/MCA student with strong CS fundamentals, DSA, and coursework or projects in web/AI development.",
                "₹35,000 - ₹50,000 / month",
                LocalDate.now().plusDays(18)
            )
        );

        jobRepository.saveAll(sampleJobs);
        log.info("Seeded {} sample jobs and demo accounts (hr@hiresense.ai / candidate@hiresense.ai).", sampleJobs.size());
    }

    private Job buildJob(
        User hrUser,
        String title,
        String company,
        String location,
        EmploymentType type,
        String expReq,
        int minExp,
        String skillsJson,
        String desc,
        String resp,
        String qual,
        String salary,
        LocalDate deadline
    ) {
        Job job = new Job();
        job.setHrUser(hrUser);
        job.setTitle(title);
        job.setCompanyName(company);
        job.setLocation(location);
        job.setEmploymentType(type);
        job.setExperienceRequired(expReq);
        job.setMinExperienceYears(minExp);
        job.setRequiredSkillsJson(skillsJson);
        job.setDescription(desc);
        job.setResponsibilities(resp);
        job.setQualifications(qual);
        job.setSalaryRange(salary);
        job.setApplicationDeadline(deadline);
        job.setStatus(JobStatus.ACTIVE);
        job.setVersion(1);
        return job;
    }
}
