package br.com.gdssolar.solarquote.service;

import br.com.gdssolar.solarquote.dto.health.HealthResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
public class HealthService {

    private static final Logger log = LoggerFactory.getLogger(HealthService.class);

    private final JdbcTemplate jdbcTemplate;

    public HealthService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public HealthResponse verificar() {
        try {
            String versao = jdbcTemplate.queryForObject("SHOW server_version", String.class);
            return new HealthResponse("ONLINE", "CONECTADO", versao, Instant.now());
        } catch (DataAccessException e) {
            log.error("Falha ao conectar no banco de dados: {}", e.getMessage());
            return new HealthResponse("ONLINE", "INDISPONIVEL", null, Instant.now());
        }
    }
}
