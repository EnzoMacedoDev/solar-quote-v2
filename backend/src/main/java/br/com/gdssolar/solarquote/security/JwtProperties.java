package br.com.gdssolar.solarquote.security;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.time.Duration;

/** Configuração do token (application.yml → solarquote.jwt). */
@ConfigurationProperties(prefix = "solarquote.jwt")
public record JwtProperties(String secret, Duration expiracao) {
}
