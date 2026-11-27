package com.hiresense.security;

import com.hiresense.config.AppProperties;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import javax.crypto.SecretKey;
import org.springframework.stereotype.Service;

@Service
public class JwtService {

    private final AppProperties appProperties;
    private final SecretKey signingKey;

    public JwtService(AppProperties appProperties) {
        this.appProperties = appProperties;
        String rawSecret = appProperties.getJwt().getSecret();
        if (rawSecret == null || rawSecret.length() < 32) {
            rawSecret = "HireSenseAIDefaultFallbackSecretKeyMinimum32Chars2026!";
        }
        this.signingKey = Keys.hmacShaKeyFor(rawSecret.getBytes(StandardCharsets.UTF_8));
    }

    public String generateToken(UserPrincipal principal) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + appProperties.getJwt().getExpirationMs());
        return Jwts.builder()
            .subject(principal.getEmail())
            .claim("userId", principal.getId())
            .claim("role", principal.getRole().name())
            .claim("name", principal.getName())
            .issuedAt(now)
            .expiration(expiry)
            .signWith(signingKey)
            .compact();
    }

    public String extractEmail(String token) {
        return parseClaims(token).getSubject();
    }

    public boolean isTokenValid(String token, UserPrincipal principal) {
        Claims claims = parseClaims(token);
        String email = claims.getSubject();
        Date expiration = claims.getExpiration();
        return email != null
            && email.equalsIgnoreCase(principal.getEmail())
            && expiration != null
            && expiration.after(new Date());
    }

    private Claims parseClaims(String token) {
        return Jwts.parser()
            .verifyWith(signingKey)
            .build()
            .parseSignedClaims(token)
            .getPayload();
    }
}
