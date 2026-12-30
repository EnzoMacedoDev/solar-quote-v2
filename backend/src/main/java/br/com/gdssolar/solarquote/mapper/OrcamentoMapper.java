package br.com.gdssolar.solarquote.mapper;

import br.com.gdssolar.solarquote.dto.orcamento.OrcamentoDetalheResponse;
import br.com.gdssolar.solarquote.dto.orcamento.OrcamentoResumoResponse;
import br.com.gdssolar.solarquote.entity.Orcamento;
import br.com.gdssolar.solarquote.entity.SistemaFotovoltaico;

/** Converte entidades de orçamento em DTOs de resposta. Chamar dentro de uma transação. */
public final class OrcamentoMapper {

    private OrcamentoMapper() {
    }

    public static OrcamentoResumoResponse resumo(Orcamento o) {
        SistemaFotovoltaico s = o.getSistema();
        return new OrcamentoResumoResponse(
                o.getId(),
                o.getCodigo(),
                o.getCliente().getNome(),
                o.getLocalInstalacao(),
                s.getPainelNome(),
                s.getQuantidadePaineis(),
                s.getPotenciaKwp(),
                s.getGeracaoMensalKwh(),
                o.getValorTotal(),
                o.getStatus(),
                o.getCriadoEm(),
                o.getAtualizadoEm());
    }

    public static OrcamentoDetalheResponse detalhe(Orcamento o) {
        SistemaFotovoltaico s = o.getSistema();
        var sistema = new OrcamentoDetalheResponse.Sistema(
                s.getPainel().getId(),
                s.getPainelNome(),
                s.getPainelFabricante(),
                s.getPainelPotenciaWp(),
                s.getPainelPreco(),
                s.getQuantidadePaineis(),
                s.getPotenciaTotalWp(),
                s.getPotenciaKwp(),
                s.getGeracaoMensalKwh());

        var itens = o.getItens().stream()
                .map(i -> new OrcamentoDetalheResponse.Item(i.getId(), i.getDescricao(), i.getQuantidade(), i.getUnidade()))
                .toList();

        return new OrcamentoDetalheResponse(
                o.getId(),
                o.getCodigo(),
                o.getCliente().getId(),
                o.getCliente().getNome(),
                o.getLocalInstalacao(),
                o.getTelefone(),
                o.isTelefoneWhatsapp(),
                o.getStatus(),
                sistema,
                itens,
                o.getValorEntrada(),
                o.getValorInstalacao(),
                o.getValorTotal(),
                o.getValorSemDesconto(),
                o.getNomeOferta(),
                o.getCriadoPor().getNome(),
                o.getCriadoEm(),
                o.getAtualizadoEm());
    }
}
