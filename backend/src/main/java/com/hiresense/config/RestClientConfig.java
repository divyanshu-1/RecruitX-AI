package com.hiresense.config;

import java.time.Duration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

@Configuration
public class RestClientConfig {

    @Bean
    public RestClient aiRestClient(AppProperties appProperties) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(15));
        factory.setReadTimeout(Duration.ofSeconds(appProperties.getAi().getTimeoutSeconds()));
        String serviceUrl = appProperties.getAi().getServiceUrl();
        String normalizedBaseUrl = serviceUrl != null ? serviceUrl.trim().replaceAll("/+$", "") : "";
        return RestClient.builder()
            .baseUrl(normalizedBaseUrl)
            .requestFactory(factory)
            .build();
    }
}
