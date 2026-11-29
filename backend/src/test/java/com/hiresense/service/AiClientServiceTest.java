package com.hiresense.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hiresense.config.AppProperties;
import com.hiresense.dto.ai.AiProcessResponse;
import com.hiresense.exception.AiServiceException;
import java.nio.file.Files;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

class AiClientServiceTest {

    @Test
    void processResumePdfRetriesAfterRenderHtml502AndSucceeds() throws Exception {
        RestClient.Builder builder = RestClient.builder().baseUrl("http://ai.local");
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();

        AppProperties props = new AppProperties();
        props.getAi().setServiceUrl("http://ai.local");
        props.getAi().setServiceSecret("test-secret");

        AiClientService client = new AiClientService(builder.build(), props, new ObjectMapper());

        server.expect(requestTo("http://ai.local/api/v1/resumes/process"))
            .andExpect(method(HttpMethod.POST))
            .andRespond(withStatus(HttpStatus.BAD_GATEWAY)
                .contentType(MediaType.TEXT_HTML)
                .body("<!DOCTYPE html><html><style>* { margin: 0; }</style><body>Loading</body></html>"));

        server.expect(requestTo("http://ai.local/health"))
            .andExpect(method(HttpMethod.GET))
            .andRespond(withSuccess("{\"status\":\"UP\"}", MediaType.APPLICATION_JSON));

        server.expect(requestTo("http://ai.local/api/v1/resumes/process"))
            .andExpect(method(HttpMethod.POST))
            .andRespond(withSuccess(
                "{\"resume_id\":1,\"candidate_id\":2,\"resume_version\":1,\"page_count\":1,\"chunk_count\":4,\"extracted_text_preview\":\"Java\",\"embedding_model\":\"all-MiniLM-L6-v2\",\"collection_name\":\"hiresense_resumes\"}",
                MediaType.APPLICATION_JSON
            ));

        Path tempPdf = Files.createTempFile("resume-test", ".pdf");
        try {
            Files.writeString(tempPdf, "%PDF-1.4\n%test");
            AiProcessResponse res = client.processResumePdf(1L, 2L, 1, tempPdf);
            assertNotNull(res);
            assertEquals(4, res.getChunkCount());
            server.verify();
        } finally {
            Files.deleteIfExists(tempPdf);
        }
    }

    @Test
    void processResumePdfSanitizesHtmlErrorWhenRetriesExhausted() throws Exception {
        RestClient.Builder builder = RestClient.builder().baseUrl("http://ai.local");
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();

        AppProperties props = new AppProperties();
        props.getAi().setServiceUrl("http://ai.local");
        props.getAi().setServiceSecret("test-secret");

        AiClientService client = new AiClientService(builder.build(), props, new ObjectMapper());

        String renderHtml = "<!DOCTYPE html><html><style>url(\"data:font/woff2;base64,d09GMg==\")</style><body>502</body></html>";

        server.expect(requestTo("http://ai.local/api/v1/resumes/process"))
            .andRespond(withStatus(HttpStatus.BAD_GATEWAY).contentType(MediaType.TEXT_HTML).body(renderHtml));
        server.expect(requestTo("http://ai.local/health"))
            .andRespond(withSuccess("{\"status\":\"UP\"}", MediaType.APPLICATION_JSON));
        server.expect(requestTo("http://ai.local/api/v1/resumes/process"))
            .andRespond(withStatus(HttpStatus.BAD_GATEWAY).contentType(MediaType.TEXT_HTML).body(renderHtml));
        server.expect(requestTo("http://ai.local/health"))
            .andRespond(withSuccess("{\"status\":\"UP\"}", MediaType.APPLICATION_JSON));
        server.expect(requestTo("http://ai.local/api/v1/resumes/process"))
            .andRespond(withStatus(HttpStatus.BAD_GATEWAY).contentType(MediaType.TEXT_HTML).body(renderHtml));

        Path tempPdf = Files.createTempFile("resume-fail-test", ".pdf");
        try {
            Files.writeString(tempPdf, "%PDF-1.4\n%test");
            AiServiceException ex = assertThrows(
                AiServiceException.class,
                () -> client.processResumePdf(1L, 2L, 1, tempPdf)
            );
            assertFalse(ex.getMessage().contains("<!DOCTYPE html"));
            assertTrue(ex.getMessage().contains("HTTP 502"));
            server.verify();
        } finally {
            Files.deleteIfExists(tempPdf);
        }
    }
}
