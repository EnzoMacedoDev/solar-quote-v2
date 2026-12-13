package br.com.gdssolar.solarquote.dto.orcamento;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record ItemOrcamentoRequest(
        @NotBlank(message = "Informe a descrição do item.")
        @Size(max = 200, message = "A descrição pode ter no máximo 200 caracteres.")
        String descricao,

        @NotNull(message = "Informe a quantidade.")
        @DecimalMin(value = "0.01", message = "A quantidade deve ser maior que zero.")
        @Digits(integer = 8, fraction = 2, message = "Use no máximo 2 casas decimais na quantidade.")
        BigDecimal quantidade,

        @Size(max = 20, message = "A unidade pode ter no máximo 20 caracteres.")
        String unidade
) {
}
