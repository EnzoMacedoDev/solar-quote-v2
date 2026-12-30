package br.com.gdssolar.solarquote.dto.orcamento;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.List;

/**
 * Dados para criar ou editar um orçamento.
 * Potência e geração NÃO vêm do frontend: o backend calcula a partir do painel e da quantidade.
 * Entrada, valor na instalação e valor total são digitados (não existe fórmula entre eles).
 * Valor sem desconto e nome da oferta são opcionais e só servem para o bloco de oferta do PDF.
 */
public record OrcamentoRequest(
        @NotBlank(message = "Informe o nome do cliente.")
        @Size(max = 150, message = "O nome do cliente pode ter no máximo 150 caracteres.")
        String clienteNome,

        @NotBlank(message = "Informe o local da instalação.")
        @Size(max = 150, message = "O local pode ter no máximo 150 caracteres.")
        String localInstalacao,

        /** Opcional: DDD + número, só dígitos. */
        @Pattern(regexp = "[1-9][1-9][0-9]{8,9}", message = "Informe o DDD e o número do telefone.")
        String telefone,

        Boolean telefoneWhatsapp,

        @NotNull(message = "Selecione o painel.")
        Long painelId,

        @NotNull(message = "Informe a quantidade de painéis.")
        @Positive(message = "A quantidade de painéis deve ser maior que zero.")
        @Max(value = 10000, message = "A quantidade deve ser de no máximo 10.000.")
        Integer quantidadePaineis,

        @Valid
        @Size(max = 50, message = "O orçamento pode ter no máximo 50 itens.")
        List<ItemOrcamentoRequest> itens,

        @DecimalMin(value = "0.00", message = "A entrada não pode ser negativa.")
        @Digits(integer = 10, fraction = 2, message = "Use no máximo 2 casas decimais.")
        BigDecimal valorEntrada,

        @DecimalMin(value = "0.00", message = "O valor na instalação não pode ser negativo.")
        @Digits(integer = 10, fraction = 2, message = "Use no máximo 2 casas decimais.")
        BigDecimal valorInstalacao,

        @NotNull(message = "Informe o valor total do orçamento.")
        @DecimalMin(value = "0.00", message = "O valor total não pode ser negativo.")
        @Digits(integer = 10, fraction = 2, message = "Use no máximo 2 casas decimais.")
        BigDecimal valorTotal,

        @DecimalMin(value = "0.00", message = "O valor sem desconto não pode ser negativo.")
        @Digits(integer = 10, fraction = 2, message = "Use no máximo 2 casas decimais.")
        BigDecimal valorSemDesconto,

        /** "BLACK FRIDAY" ou "PROMOÇÃO". Obrigatório quando há valor sem desconto. */
        @Size(max = 60, message = "O tipo da oferta pode ter no máximo 60 caracteres.")
        String nomeOferta
) {
    public List<ItemOrcamentoRequest> itensOuVazio() {
        return itens == null ? List.of() : itens;
    }
}
