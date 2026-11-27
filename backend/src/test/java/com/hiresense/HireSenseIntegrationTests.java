package com.hiresense;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.hiresense.dto.ai.AiAnalyzeRequest;
import com.hiresense.dto.ai.AiAnalyzeResponse;
import com.hiresense.dto.ai.AiProcessResponse;
import com.hiresense.service.AiClientService;
import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.mockito.ArgumentMatchers.any;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class HireSenseIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private AiClientService aiClientService;

    @Test
    void fullEndToEndAuthJobResumeAnalysisAndApplicationFlow() throws Exception {
        // 1. Register HR
        String hrReg = """
            {"name":"Priya Nair","email":"priya.hr@acme.com","password":"Password123!","role":"HR","companyName":"Acme Tech"}
            """;
        MvcResult hrRes = mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(hrReg))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.role").value("HR"))
            .andReturn();
        String hrToken = objectMapper.readTree(hrRes.getResponse().getContentAsString()).get("token").asText();

        // Duplicate registration should fail with 409
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(hrReg))
            .andExpect(status().isConflict());

        // 2. Register Candidate
        String candReg = """
            {"name":"Rohan Verma","email":"rohan@example.com","password":"Password123!","role":"CANDIDATE"}
            """;
        MvcResult candRes = mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(candReg))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.role").value("CANDIDATE"))
            .andReturn();
        String candToken = objectMapper.readTree(candRes.getResponse().getContentAsString()).get("token").asText();

        // Invalid login should return 401
        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"rohan@example.com\",\"password\":\"WrongPass!\"}"))
            .andExpect(status().isUnauthorized());

        // 3. Role enforcement: Candidate cannot create HR job
        String jobPayload = """
            {
              "title":"Backend Java Developer",
              "location":"Bengaluru",
              "employmentType":"FULL_TIME",
              "experienceRequired":"2-4 years",
              "minExperienceYears":2,
              "requiredSkills":["Java","Spring Boot","MySQL"],
              "description":"Build Spring Boot APIs and MySQL data models."
            }
            """;
        mockMvc.perform(post("/api/hr/jobs")
                .header("Authorization", "Bearer " + candToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(jobPayload))
            .andExpect(status().isForbidden());

        // HR creates job
        MvcResult jobRes = mockMvc.perform(post("/api/hr/jobs")
                .header("Authorization", "Bearer " + hrToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(jobPayload))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.title").value("Backend Java Developer"))
            .andReturn();
        long jobId = objectMapper.readTree(jobRes.getResponse().getContentAsString()).get("id").asLong();

        // 4. Invalid PDF upload rejected
        MockMultipartFile badPdf = new MockMultipartFile(
            "file", "malware.pdf", "application/pdf", "NOT_A_PDF".getBytes(StandardCharsets.UTF_8)
        );
        mockMvc.perform(multipart("/api/resumes/upload")
                .file(badPdf)
                .header("Authorization", "Bearer " + candToken))
            .andExpect(status().isBadRequest());

        // 5. Valid PDF upload succeeds & triggers AI indexing
        AiProcessResponse mockProcess = new AiProcessResponse();
        mockProcess.setPageCount(1);
        mockProcess.setChunkCount(3);
        mockProcess.setExtractedTextPreview("Rohan Verma Java Spring Boot MySQL Engineer");
        mockProcess.setStatus("INDEXED");
        Mockito.when(aiClientService.processResumePdf(any(), any(), any(), any())).thenReturn(mockProcess);

        MockMultipartFile validPdf = new MockMultipartFile(
            "file", "rohan_resume.pdf", "application/pdf", "%PDF-1.4\n1 0 obj\n<<>>\nendobj\n".getBytes(StandardCharsets.UTF_8)
        );
        MvcResult uploadRes = mockMvc.perform(multipart("/api/resumes/upload")
                .file(validPdf)
                .param("title", "Rohan Java Resume")
                .header("Authorization", "Bearer " + candToken))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.vectorIndexed").value(true))
            .andExpect(jsonPath("$.chunkCount").value(3))
            .andReturn();
        long resumeId = objectMapper.readTree(uploadRes.getResponse().getContentAsString()).get("id").asLong();

        // 6. Run RAG Analysis
        AiAnalyzeResponse mockAnalyze = new AiAnalyzeResponse();
        mockAnalyze.setConfigHash("test-cfg");
        mockAnalyze.setOverallScore(85.0);
        mockAnalyze.setSkillsScore(100.0);
        mockAnalyze.setExperienceScore(72.0);
        mockAnalyze.setEducationScore(75.0);
        mockAnalyze.setProjectsScore(74.0);
        mockAnalyze.setScoreExplanation("Weighted score = 85.0/100");
        mockAnalyze.setMatchingSkills(objectMapper.readTree("[{\"skill\":\"Java\",\"evidence\":\"3 yrs Java\",\"chunk_index\":0,\"page_number\":1}]"));
        mockAnalyze.setPartialSkills(objectMapper.createArrayNode());
        mockAnalyze.setMissingSkills(objectMapper.createArrayNode());
        mockAnalyze.setRelevantExperience(objectMapper.createArrayNode());
        mockAnalyze.setEducationRelevance(objectMapper.readTree("{\"status\":\"MODERATE\",\"details\":\"B.Tech CS\"}"));
        mockAnalyze.setProjectRelevance(objectMapper.readTree("{\"status\":\"MODERATE\",\"details\":\"Spring Boot App\",\"projects\":[]}"));
        mockAnalyze.setStrengths(objectMapper.readTree("[\"Strong Java and Spring Boot alignment\"]"));
        mockAnalyze.setAreasForImprovement(objectMapper.createArrayNode());
        mockAnalyze.setActionableSuggestions(objectMapper.createArrayNode());
        mockAnalyze.setUnavailableInformation(objectMapper.createArrayNode());
        mockAnalyze.setSupportingEvidence(objectMapper.readTree("[{\"chunk_index\":0,\"page_number\":1,\"similarity_score\":0.89,\"text\":\"Java Spring Boot MySQL\"}]"));
        mockAnalyze.setSummary("Strong match for Backend Java Developer.");
        mockAnalyze.setDisclaimer("Informational estimate only.");
        mockAnalyze.setLlmModel("gemini-2.5-flash");
        Mockito.when(aiClientService.analyzeResumeForJob(any(AiAnalyzeRequest.class))).thenReturn(mockAnalyze);

        String analyzeReq = "{\"resumeId\":" + resumeId + ",\"jobId\":" + jobId + "}";
        mockMvc.perform(post("/api/resumes/analyze")
                .header("Authorization", "Bearer " + candToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(analyzeReq))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.overallScore").value(85.0))
            .andExpect(jsonPath("$.cached").value(false));

        // Second call should hit cache
        mockMvc.perform(post("/api/resumes/analyze")
                .header("Authorization", "Bearer " + candToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(analyzeReq))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.cached").value(true));

        // 7. Apply for job + prevent duplicate application
        String applyReq = "{\"jobId\":" + jobId + ",\"resumeId\":" + resumeId + ",\"coverNote\":\"Excited to join\"}";
        MvcResult appRes = mockMvc.perform(post("/api/applications")
                .header("Authorization", "Bearer " + candToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(applyReq))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.status").value("APPLIED"))
            .andExpect(jsonPath("$.compatibilityScore").value(85.0))
            .andReturn();
        long appId = objectMapper.readTree(appRes.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(post("/api/applications")
                .header("Authorization", "Bearer " + candToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(applyReq))
            .andExpect(status().isConflict());

        // 8. HR views applicants and updates status to SHORTLISTED
        mockMvc.perform(get("/api/hr/jobs/" + jobId + "/applicants")
                .header("Authorization", "Bearer " + hrToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].id").value(appId));

        mockMvc.perform(patch("/api/hr/applications/" + appId + "/status")
                .header("Authorization", "Bearer " + hrToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"SHORTLISTED\",\"remarks\":\"Great Spring Boot match\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("SHORTLISTED"));

        // 9. Candidate verifies status history
        mockMvc.perform(get("/api/applications/" + appId + "/history")
                .header("Authorization", "Bearer " + candToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(2))
            .andExpect(jsonPath("$[1].newStatus").value("SHORTLISTED"));
    }
}
