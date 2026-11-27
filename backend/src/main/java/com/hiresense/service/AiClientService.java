package com.hiresense.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.hiresense.config.AppProperties;
import com.hiresense.dto.ai.AiAnalyzeRequest;
import com.hiresense.dto.ai.AiAnalyzeResponse;
import com.hiresense.dto.ai.AiProcessResponse;
import com.hiresense.exception.AiServiceException;
import java.nio.file.Path;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

@Service
public class AiClientService {

    private static final Logger log = LoggerFactory.getLogger(AiClientService.class);
    private static final String SECRET_HEADER = "X-AI-Service-Secret";

    private final RestClient aiRestClient;
    private final AppProperties appProperties;
    private final ObjectMapper objectMapper;

    public AiClientService(RestClient aiRestClient, AppProperties appProperties, ObjectMapper objectMapper) {
        this.aiRestClient = aiRestClient;
        this.appProperties = appProperties;
        this.objectMapper = objectMapper;
    }

    public AiProcessResponse processResumePdf(Long resumeId, Long candidateId, Integer version, Path pdfPath) {
        try {
            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            body.add("resume_id", String.valueOf(resumeId));
            body.add("candidate_id", String.valueOf(candidateId));
            body.add("resume_version", String.valueOf(version));

            HttpHeaders fileHeaders = new HttpHeaders();
            fileHeaders.setContentType(MediaType.APPLICATION_PDF);
            body.add("file", new HttpEntity<>(new FileSystemResource(pdfPath), fileHeaders));

            return aiRestClient.post()
                .uri("/api/v1/resumes/process")
                .header(SECRET_HEADER, appProperties.getAi().getServiceSecret())
                .contentType(MediaType.MULTIPART_FORM_DATA)
                .body(body)
                .retrieve()
                .body(AiProcessResponse.class);
        } catch (RestClientResponseException ex) {
            throw translateAiError("PDF vector indexing failed", ex);
        } catch (ResourceAccessException ex) {
            log.error("AI service unreachable during PDF processing: {}", ex.getMessage());
            throw new AiServiceException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "AI_SERVICE_UNAVAILABLE",
                "AI service is currently unavailable. Please ensure the FastAPI RAG microservice is running."
            );
        }
    }

    public AiAnalyzeResponse analyzeResumeForJob(AiAnalyzeRequest request) {
        try {
            return aiRestClient.post()
                .uri("/api/v1/resumes/analyze")
                .header(SECRET_HEADER, appProperties.getAi().getServiceSecret())
                .contentType(MediaType.APPLICATION_JSON)
                .body(request)
                .retrieve()
                .body(AiAnalyzeResponse.class);
        } catch (RestClientResponseException ex) {
            throw translateAiError("RAG analysis failed", ex);
        } catch (ResourceAccessException ex) {
            log.error("AI service unreachable during resume analysis: {}", ex.getMessage());
            throw new AiServiceException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "AI_SERVICE_UNAVAILABLE",
                "AI service is currently unavailable or timed out. Please retry shortly."
            );
        }
    }

    public void deleteResumeVectors(Long resumeId, Long candidateId) {
        try {
            aiRestClient.delete()
                .uri(uriBuilder -> uriBuilder
                    .path("/api/v1/resumes/{resumeId}/vectors")
                    .queryParam("candidate_id", candidateId)
                    .build(resumeId))
                .header(SECRET_HEADER, appProperties.getAi().getServiceSecret())
                .retrieve()
                .toBodilessEntity();
        } catch (Exception ex) {
            log.warn("Failed to delete ChromaDB vectors for resumeId={}: {}", resumeId, ex.getMessage());
        }
    }

    private AiServiceException translateAiError(String prefix, RestClientResponseException ex) {
        String detail = ex.getResponseBodyAsString();
        try {
            JsonNode node = objectMapper.readTree(detail);
            if (node.has("detail")) {
                detail = node.get("detail").asText();
            }
        } catch (Exception ignored) {
        }
        HttpStatus status = HttpStatus.resolve(ex.getStatusCode().value());
        if (status == null) {
            status = HttpStatus.BAD_GATEWAY;
        }
        log.warn("AI service returned {} ({}): {}", status.value(), prefix, detail);
        return new AiServiceException(status, "AI_SERVICE_ERROR", prefix + ": " + detail);
    }
}
