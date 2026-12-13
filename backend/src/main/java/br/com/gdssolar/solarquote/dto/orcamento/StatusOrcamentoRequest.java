package br.com.gdssolar.solarquote.dto.orcamento;

import br.com.gdssolar.solarquote.domain.enums.StatusOrcamento;
import jakarta.validation.constraints.NotNull;

public record StatusOrcamentoRequest(
        @NotNull(message = "Informe o novo status.")
        StatusOrcamento status
) {
}
