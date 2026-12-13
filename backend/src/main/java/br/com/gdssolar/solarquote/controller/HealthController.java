package br.com.gdssolar.solarquote.controller;

import br.com.gdssolar.solarquote.dto.health.HealthResponse;
import br.com.gdssolar.solarquote.service.HealthService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/health")
public class HealthController {

    private final HealthService healthService;

    public HealthController(HealthService healthService) {
        this.healthService = healthService;
    }

    /**
     * Retorna 200 quando API e banco estão funcionando,
     * ou 503 quando a API está no ar mas o banco não responde.
     */
    @GetMapping
    public ResponseEntity<HealthResponse> verificar() {
        HealthResponse resposta = healthService.verificar();
        HttpStatus status = resposta.bancoConectado() ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE;
        return ResponseEntity.status(status).body(resposta);
    }
}
