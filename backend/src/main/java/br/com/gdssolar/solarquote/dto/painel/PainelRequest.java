package br.com.gdssolar.solarquote.dto.painel;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

/** Dados para cadastrar ou editar um painel. */
public record PainelRequest(
        @NotBlank(message = "Informe o nome do painel.")
        @Size(max = 120, message = "O nome pode ter no máximo 120 caracteres.")
        String nome,

        @NotBlank(message = "Informe o fabricante.")
        @Size(max = 80, message = "O fabricante pode ter no máximo 80 caracteres.")
        String fabricante,

        @NotNull(message = "Informe a potência.")
        @Positive(message = "A potência deve ser maior que zero.")
        @Max(value = 2000, message = "A potência deve ser de no máximo 2.000 Wp.")
        Integer potenciaWp,

        @NotNull(message = "Informe o preço.")
        @DecimalMin(value = "0.00", message = "O preço não pode ser negativo.")
        @Digits(integer = 10, fraction = 2, message = "Use no máximo 2 casas decimais no preço.")
        BigDecimal preco
) {
}
