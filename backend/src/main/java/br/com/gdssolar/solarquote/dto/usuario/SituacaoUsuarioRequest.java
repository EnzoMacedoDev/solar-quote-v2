package br.com.gdssolar.solarquote.dto.usuario;

import jakarta.validation.constraints.NotNull;

public record SituacaoUsuarioRequest(
        @NotNull(message = "Informe se o usuário fica ativo.")
        Boolean ativo
) {
}
