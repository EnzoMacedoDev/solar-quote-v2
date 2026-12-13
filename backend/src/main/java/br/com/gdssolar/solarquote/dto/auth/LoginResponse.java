package br.com.gdssolar.solarquote.dto.auth;

import java.time.Instant;

/**
 * @param token    enviar em toda requisição: "Authorization: Bearer {token}"
 * @param expiraEm quando o token deixa de valer
 */
public record LoginResponse(String token, Instant expiraEm, UsuarioResponse usuario) {
}
