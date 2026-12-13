package br.com.gdssolar.solarquote.dto.painel;

import jakarta.validation.constraints.NotNull;

/** Ativar (true) ou desativar (false) um painel. */
public record PainelSituacaoRequest(
        @NotNull(message = "Informe se o painel fica ativo.")
        Boolean ativo
) {
}
