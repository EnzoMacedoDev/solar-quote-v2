package br.com.gdssolar.solarquote.dto.health;

import java.time.Instant;

/**
 * Situação da API e da conexão com o banco de dados.
 *
 * @param api          sempre "ONLINE" quando a API responde
 * @param banco        "CONECTADO" ou "INDISPONIVEL"
 * @param versaoBanco  versão do PostgreSQL (null se o banco estiver indisponível)
 * @param verificadoEm momento da verificação
 */
public record HealthResponse(
        String api,
        String banco,
        String versaoBanco,
        Instant verificadoEm
) {
    public boolean bancoConectado() {
        return "CONECTADO".equals(banco);
    }
}
