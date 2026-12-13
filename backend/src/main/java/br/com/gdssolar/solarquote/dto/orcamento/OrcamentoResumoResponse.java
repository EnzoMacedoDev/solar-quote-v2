package br.com.gdssolar.solarquote.dto.orcamento;

import br.com.gdssolar.solarquote.domain.enums.StatusOrcamento;

import java.math.BigDecimal;
import java.time.Instant;

/** Linha da listagem de orçamentos. */
public record OrcamentoResumoResponse(
        Long id,
        String codigo,
        String clienteNome,
        String localInstalacao,
        String painelNome,
        Integer quantidadePaineis,
        BigDecimal potenciaKwp,
        BigDecimal geracaoMensalKwh,
        BigDecimal valorTotal,
        StatusOrcamento status,
        Instant criadoEm,
        Instant atualizadoEm
) {
}
