package com.hiresense.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private static final int AUTH_MAX_REQUESTS_PER_MIN = 30;
    private static final int ANALYZE_MAX_REQUESTS_PER_MIN = 20;
    private static final long WINDOW_MS = 60_000L;

    private final Map<String, Deque<Long>> requestBuckets = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(
        @NonNull HttpServletRequest request,
        @NonNull HttpServletResponse response,
        @NonNull FilterChain filterChain
    ) throws ServletException, IOException {
        String path = request.getRequestURI();
        int limit = 0;

        if ("/api/auth/login".equals(path) || "/api/auth/register".equals(path)) {
            limit = AUTH_MAX_REQUESTS_PER_MIN;
        } else if (path.endsWith("/analyze")) {
            limit = ANALYZE_MAX_REQUESTS_PER_MIN;
        }

        if (limit > 0) {
            String clientIp = request.getRemoteAddr();
            String key = clientIp + ":" + path;
            if (!allowRequest(key, limit)) {
                response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
                response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                response.getWriter().write(
                    "{\"timestamp\":\"" + Instant.now() + "\",\"status\":429,\"error\":\"TOO_MANY_REQUESTS\","
                    + "\"message\":\"Rate limit exceeded. Please wait a minute before trying again.\",\"path\":\"" + path + "\"}"
                );
                return;
            }
        }

        filterChain.doFilter(request, response);
    }

    private boolean allowRequest(String key, int limit) {
        long now = System.currentTimeMillis();
        Deque<Long> timestamps = requestBuckets.computeIfAbsent(key, k -> new ArrayDeque<>());
        synchronized (timestamps) {
            while (!timestamps.isEmpty() && now - timestamps.peekFirst() > WINDOW_MS) {
                timestamps.pollFirst();
            }
            if (timestamps.size() >= limit) {
                return false;
            }
            timestamps.addLast(now);
            return true;
        }
    }
}
