package com.hiresense.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.hiresense.config.AppProperties;
import com.hiresense.dto.ai.AiAnalyzeRequest;
import com.hiresense.dto.ai.AiAnalyzeResponse;
import com.hiresense.dto.ai.AiProcessResponse;
import com.hiresense.exception.AiServiceException;
import java.nio.file.Path;
import java.util.Locale;
import java.util.concurrent.CompletableFuture;
import java.util.function.Supplier;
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
    private static final int MAX_COLD_START_ATTEMPTS = 3;
    private static final long RETRY_DEADLINE_MS = 95_000L;
    private static final long WARMUP_COOLDOWN_MS = 60_000L;

    private final RestClient aiRestClient;
    private final AppProperties appProperties;
    private final ObjectMapper objectMapper;
    private volatile long lastWarmupAttemptMs = 0L;

    public AiClientService(RestClient aiRestClient, AppProperties appProperties, ObjectMapper objectMapper) {
        this.aiRestClient = aiRestClient;
        this.appProperties = appProperties;
        this.objectMapper = objectMapper;
    }

    /**
     * Proactively wakes sleeping free-tier AI containers (e.g. Render) in the background.
     */
    public void warmUpAsync() {
        long now = System.currentTimeMillis();
        if (now - lastWarmupAttemptMs < WARMUP_COOLDOWN_MS) {
            return;
        }
        lastWarmupAttemptMs = now;
        CompletableFuture.runAsync(() -> {
            try {
                pingHealth();
            } catch (Exception ex) {
                log.debug("Background AI warmup ping did not complete: {}", ex.getMessage());
            }
        });
    }

    public AiProcessResponse processResumePdf(Long resumeId, Long candidateId, Integer version, Path pdfPath) {
        return executeWithColdStartRetry(
            () -> {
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
            },
            "PDF vector indexing failed",
            "AI service is currently unavailable. Please ensure the FastAPI RAG microservice is running."
        );
    }

    public AiAnalyzeResponse analyzeResumeForJob(AiAnalyzeRequest request) {
        return executeWithColdStartRetry(
            () -> aiRestClient.post()
                .uri("/api/v1/resumes/analyze")
                .header(SECRET_HEADER, appProperties.getAi().getServiceSecret())
                .contentType(MediaType.APPLICATION_JSON)
                .body(request)
                .retrieve()
                .body(AiAnalyzeResponse.class),
            "RAG analysis failed",
            "AI service is currently unavailable or timed out. Please retry shortly."
        );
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

    private <T> T executeWithColdStartRetry(Supplier<T> operation, String errorPrefix, String unreachableMessage) {
        long startTime = System.currentTimeMillis();
        for (int attempt = 1; attempt <= MAX_COLD_START_ATTEMPTS; attempt++) {
            try {
                return operation.get();
            } catch (RestClientResponseException ex) {
                boolean transientError = isTransientGatewayOrHtmlError(ex);
                boolean withinBudget = (System.currentTimeMillis() - startTime) < RETRY_DEADLINE_MS;
                if (transientError && attempt < MAX_COLD_START_ATTEMPTS && withinBudget) {
                    log.warn(
                        "AI service returned transient HTTP {} during attempt {}/{} ({}); waking AI service via /health before retry.",
                        ex.getStatusCode().value(),
                        attempt,
                        MAX_COLD_START_ATTEMPTS,
                        errorPrefix
                    );
                    waitForAiWakeup();
                    continue;
                }
                throw translateAiError(errorPrefix, ex);
            } catch (ResourceAccessException ex) {
                boolean withinBudget = (System.currentTimeMillis() - startTime) < RETRY_DEADLINE_MS;
                if (attempt < MAX_COLD_START_ATTEMPTS && withinBudget) {
                    log.warn(
                        "AI service unreachable during attempt {}/{} ({}): {}. Pinging /health before retry.",
                        attempt,
                        MAX_COLD_START_ATTEMPTS,
                        errorPrefix,
                        ex.getMessage()
                    );
                    waitForAiWakeup();
                    continue;
                }
                log.error("AI service unreachable ({}): {}", errorPrefix, ex.getMessage());
                throw new AiServiceException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "AI_SERVICE_UNAVAILABLE",
                    unreachableMessage
                );
            }
        }
        throw new AiServiceException(HttpStatus.SERVICE_UNAVAILABLE, "AI_SERVICE_UNAVAILABLE", unreachableMessage);
    }

    private void waitForAiWakeup() {
        try {
            pingHealth();
            return;
        } catch (Exception ex) {
            log.debug("AI /health wakeup ping failed, sleeping briefly before retry: {}", ex.getMessage());
        }
        try {
            Thread.sleep(4000L);
        } catch (InterruptedException ie) {
            Thread.currentThread().interrupt();
        }
    }

    private void pingHealth() {
        aiRestClient.get()
            .uri("/health")
            .retrieve()
            .toBodilessEntity();
    }

    private boolean isTransientGatewayOrHtmlError(RestClientResponseException ex) {
        int code = ex.getStatusCode().value();
        if (code == 429 || code == 502 || code == 503 || code == 504) {
            return true;
        }
        return isHtmlPayload(ex.getResponseBodyAsString());
    }

    private boolean isHtmlPayload(String body) {
        if (body == null) {
            return false;
        }
        String trimmed = body.trim().toLowerCase(Locale.ROOT);
        return trimmed.startsWith("<!doctype") || trimmed.startsWith("<html") || trimmed.contains("<html");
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
        if (isHtmlPayload(detail) || detail == null || detail.isBlank()) {
            log.warn("AI service returned non-JSON/HTML HTTP {} ({})", status.value(), prefix);
            return new AiServiceException(
                status,
                "AI_SERVICE_UNAVAILABLE",
                prefix + ": AI service returned an invalid gateway page (HTTP " + status.value()
                    + "). It may still be waking up on Render — please retry in a few seconds."
            );
        }
        String cleanDetail = detail.length() > 300 ? detail.substring(0, 300) + "..." : detail;
        log.warn("AI service returned {} ({}): {}", status.value(), prefix, cleanDetail);
        return new AiServiceException(status, "AI_SERVICE_ERROR", prefix + ": " + cleanDetail);
    }
}
