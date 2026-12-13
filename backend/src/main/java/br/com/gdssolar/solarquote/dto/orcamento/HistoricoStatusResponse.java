package br.com.gdssolar.solarquote.dto.orcamento;

import br.com.gdssolar.solarquote.domain.enums.StatusOrcamento;
import br.com.gdssolar.solarquote.entity.HistoricoStatusOrcamento;

import java.time.Instant;

/** statusAnterior é nulo no registro de criação do orçamento. */
public record HistoricoStatusResponse(
        Long id,
        StatusOrcamento statusAnterior,
        StatusOrcamento statusNovo,
        String usuarioNome,
        Instant alteradoEm
) {
    public static HistoricoStatusResponse de(HistoricoStatusOrcamento h) {
        return new HistoricoStatusResponse(
                h.getId(), h.getStatusAnterior(), h.getStatusNovo(), h.getUsuario().getNome(), h.getAlteradoEm());
    }
}
