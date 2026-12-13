package br.com.gdssolar.solarquote.dto.orcamento;

import br.com.gdssolar.solarquote.domain.enums.StatusOrcamento;

import java.util.Map;

/** Quantidade de orçamentos (não excluídos) no total e por status. Todos os status aparecem, mesmo com 0. */
public record ContagemOrcamentosResponse(long total, Map<StatusOrcamento, Long> porStatus) {
}
