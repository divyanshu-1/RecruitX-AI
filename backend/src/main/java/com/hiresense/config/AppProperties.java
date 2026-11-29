package com.hiresense.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app")
public class AppProperties {

    private Jwt jwt = new Jwt();
    private Cors cors = new Cors();
    private Storage storage = new Storage();
    private Ai ai = new Ai();
    private boolean seedEnabled = true;

    public static class Jwt {
        private String secret;
        private long expirationMs = 86400000L;

        public String getSecret() { return secret; }
        public void setSecret(String secret) { this.secret = secret; }
        public long getExpirationMs() { return expirationMs; }
        public void setExpirationMs(long expirationMs) { this.expirationMs = expirationMs; }
    }

    public static class Cors {
        private String allowedOrigins = "http://localhost:5173";

        public String getAllowedOrigins() { return allowedOrigins; }
        public void setAllowedOrigins(String allowedOrigins) { this.allowedOrigins = allowedOrigins; }
    }

    public static class Storage {
        private String uploadDir = "./uploads/resumes";
        private long maxPdfSizeBytes = 5242880L;

        public String getUploadDir() { return uploadDir; }
        public void setUploadDir(String uploadDir) { this.uploadDir = uploadDir; }
        public long getMaxPdfSizeBytes() { return maxPdfSizeBytes; }
        public void setMaxPdfSizeBytes(long maxPdfSizeBytes) { this.maxPdfSizeBytes = maxPdfSizeBytes; }
    }

    public static class Ai {
        private String serviceUrl = "http://localhost:8000";
        private String serviceSecret = "dev-internal-ai-secret-change-me";
        private int timeoutSeconds = 90;

        public String getServiceUrl() { return serviceUrl; }
        public void setServiceUrl(String serviceUrl) { this.serviceUrl = serviceUrl; }
        public String getServiceSecret() { return serviceSecret; }
        public void setServiceSecret(String serviceSecret) { this.serviceSecret = serviceSecret; }
        public int getTimeoutSeconds() { return timeoutSeconds; }
        public void setTimeoutSeconds(int timeoutSeconds) { this.timeoutSeconds = timeoutSeconds; }
    }

    public Jwt getJwt() { return jwt; }
    public void setJwt(Jwt jwt) { this.jwt = jwt; }
    public Cors getCors() { return cors; }
    public void setCors(Cors cors) { this.cors = cors; }
    public Storage getStorage() { return storage; }
    public void setStorage(Storage storage) { this.storage = storage; }
    public Ai getAi() { return ai; }
    public void setAi(Ai ai) { this.ai = ai; }
    public boolean isSeedEnabled() { return seedEnabled; }
    public void setSeedEnabled(boolean seedEnabled) { this.seedEnabled = seedEnabled; }
}
