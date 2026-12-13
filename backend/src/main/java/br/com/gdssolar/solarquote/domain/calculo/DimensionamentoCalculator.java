package br.com.gdssolar.solarquote.domain.calculo;

import java.math.BigDecimal;

/**
 * Regra oficial de dimensionamento da GDS Solar. Única fonte da regra no backend:
 * a calculadora e os orçamentos usam esta classe.
 * <p>
 * O frontend tem uma cópia da mesma regra (src/utils/dimensionamento.js) para mostrar
 * os resultados na hora; os dois lados são testados com os mesmos exemplos.
 *
 * <pre>
 * potência total (Wp)  = quantidade × potência do painel
 * potência (kWp)       = potência total ÷ 1000
 * geração mensal (kWh) = potência (kWp) × 127
 * </pre>
 */
public final class DimensionamentoCalculator {

    /** kWh gerados por mês para cada kWp instalado. Valor fixo definido pela GDS Solar. */
    public static final BigDecimal FATOR_GERACAO = BigDecimal.valueOf(127);

    private DimensionamentoCalculator() {
    }

    public static Dimensionamento calcular(int quantidadePaineis, int potenciaPainelWp) {
        if (quantidadePaineis <= 0) {
            throw new IllegalArgumentException("A quantidade de painéis deve ser maior que zero.");
        }
        if (potenciaPainelWp <= 0) {
            throw new IllegalArgumentException("A potência do painel deve ser maior que zero.");
        }

        long potenciaTotalWp = (long) quantidadePaineis * potenciaPainelWp;
        BigDecimal potenciaKwp = BigDecimal.valueOf(potenciaTotalWp).movePointLeft(3).setScale(3);
        BigDecimal geracaoMensalKwh = potenciaKwp.multiply(FATOR_GERACAO);

        return new Dimensionamento(potenciaTotalWp, potenciaKwp, geracaoMensalKwh);
    }
}
