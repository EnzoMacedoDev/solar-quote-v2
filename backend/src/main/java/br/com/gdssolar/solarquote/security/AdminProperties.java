package br.com.gdssolar.solarquote.security;

import org.springframework.boot.context.properties.ConfigurationProperties;

/** Dados do primeiro usuário (application.yml → solarquote.admin). */
@ConfigurationProperties(prefix = "solarquote.admin")
public record AdminProperties(String nome, String email, String senha) {
}
