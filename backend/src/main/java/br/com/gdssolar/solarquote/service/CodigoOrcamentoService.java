package br.com.gdssolar.solarquote.service;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.Year;
import java.time.ZoneId;

/**
 * Gera o código do orçamento: ORC-2026-0001, ORC-2026-0002...
 * A numeração recomeça a cada ano. O banco incrementa o contador de forma
 * atômica, então dois orçamentos criados ao mesmo tempo nunca recebem o mesmo número.
 */
@Service
public class CodigoOrcamentoService {

    private static final ZoneId FUSO = ZoneId.of("America/Sao_Paulo");

    private static final String PROXIMO_NUMERO = """
            INSERT INTO orcamento_sequencia (ano, ultimo) VALUES (?, 1)
            ON CONFLICT (ano) DO UPDATE SET ultimo = orcamento_sequencia.ultimo + 1
            RETURNING ultimo
            """;

    private final JdbcTemplate jdbcTemplate;

    public CodigoOrcamentoService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public String proximoCodigo() {
        int ano = Year.now(FUSO).getValue();
        Integer numero = jdbcTemplate.queryForObject(PROXIMO_NUMERO, Integer.class, ano);
        return "ORC-%d-%04d".formatted(ano, numero);
    }
}
