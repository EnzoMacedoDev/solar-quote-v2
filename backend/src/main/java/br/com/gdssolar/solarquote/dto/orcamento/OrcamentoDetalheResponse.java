package br.com.gdssolar.solarquote.dto.orcamento;

import br.com.gdssolar.solarquote.domain.enums.StatusOrcamento;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

/** Orçamento completo (visualização, edição e PDF). */
public record OrcamentoDetalheResponse(
        Long id,
        String codigo,
        Long clienteId,
        String clienteNome,
        String localInstalacao,
        String telefone,
        boolean telefoneWhatsapp,
        StatusOrcamento status,
        Sistema sistema,
        List<Item> itens,
        BigDecimal valorEntrada,
        BigDecimal valorInstalacao,
        BigDecimal valorTotal,
        BigDecimal valorSemDesconto,
        String nomeOferta,
        String criadoPorNome,
        Instant criadoEm,
        Instant atualizadoEm
) {
    /** Dados do painel como estavam na data do orçamento. */
    public record Sistema(
            Long painelId,
            String painelNome,
            String painelFabricante,
            Integer painelPotenciaWp,
            BigDecimal painelPreco,
            Integer quantidadePaineis,
            Long potenciaTotalWp,
            BigDecimal potenciaKwp,
            BigDecimal geracaoMensalKwh
    ) {
    }

    public record Item(Long id, String descricao, BigDecimal quantidade, String unidade) {
    }
}
