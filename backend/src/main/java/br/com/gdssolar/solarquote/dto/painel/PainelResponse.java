package br.com.gdssolar.solarquote.dto.painel;

import br.com.gdssolar.solarquote.entity.PainelSolar;

import java.math.BigDecimal;
import java.time.Instant;

public record PainelResponse(
        Long id,
        String nome,
        String fabricante,
        Integer potenciaWp,
        BigDecimal preco,
        boolean ativo,
        Instant criadoEm,
        Instant atualizadoEm
) {
    public static PainelResponse de(PainelSolar painel) {
        return new PainelResponse(
                painel.getId(),
                painel.getNome(),
                painel.getFabricante(),
                painel.getPotenciaWp(),
                painel.getPreco(),
                painel.isAtivo(),
                painel.getCriadoEm(),
                painel.getAtualizadoEm());
    }
}
