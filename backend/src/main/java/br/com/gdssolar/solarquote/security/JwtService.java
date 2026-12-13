package br.com.gdssolar.solarquote.security;

import br.com.gdssolar.solarquote.entity.Usuario;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.Optional;

/** Gera e valida os tokens de acesso (JWT assinado com HMAC-SHA). */
@Service
public class JwtService {

    private static final int TAMANHO_MINIMO_CHAVE = 32;

    private final SecretKey chave;
    private final JwtProperties propriedades;

    public JwtService(JwtProperties propriedades) {
        String segredo = propriedades.secret();
        if (segredo == null || segredo.getBytes(StandardCharsets.UTF_8).length < TAMANHO_MINIMO_CHAVE) {
            throw new IllegalStateException(
                    "JWT_SECRET não configurado ou com menos de " + TAMANHO_MINIMO_CHAVE
                            + " caracteres. Gere uma chave com: openssl rand -base64 48");
        }
        this.chave = Keys.hmacShaKeyFor(segredo.getBytes(StandardCharsets.UTF_8));
        this.propriedades = propriedades;
    }

    public TokenGerado gerarToken(Usuario usuario) {
        Instant agora = Instant.now();
        Instant expiraEm = agora.plus(propriedades.expiracao());

        String token = Jwts.builder()
                .subject(String.valueOf(usuario.getId()))
                .issuedAt(Date.from(agora))
                .expiration(Date.from(expiraEm))
                .signWith(chave)
                .compact();

        return new TokenGerado(token, expiraEm);
    }

    /** Retorna o ID do usuário se o token for válido e não estiver expirado. */
    public Optional<Long> extrairUsuarioId(String token) {
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(chave)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
            return Optional.of(Long.valueOf(claims.getSubject()));
        } catch (JwtException | IllegalArgumentException e) {
            return Optional.empty();
        }
    }

    public record TokenGerado(String token, Instant expiraEm) {
    }
}
