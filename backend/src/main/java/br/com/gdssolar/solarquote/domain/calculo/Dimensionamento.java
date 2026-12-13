package br.com.gdssolar.solarquote.domain.calculo;

import java.math.BigDecimal;
import java.math.RoundingMode;

/**
 * Resultado do dimensionamento de um sistema fotovoltaico.
 *
 * @param potenciaTotalWp  quantidade × potência do painel
 * @param potenciaKwp      potência total ÷ 1000 (3 casas decimais)
 * @param geracaoMensalKwh potência em kWp × 127, valor exato (3 casas)
 */
public record Dimensionamento(long potenciaTotalWp, BigDecimal potenciaKwp, BigDecimal geracaoMensalKwh) {

    /** Geração com 2 casas, arredondando para cima no meio (702,945 → 702,95). Usada na exibição e no PDF. */
    public BigDecimal geracaoMensalKwhArredondada() {
        return geracaoMensalKwh.setScale(2, RoundingMode.HALF_UP);
    }
}
