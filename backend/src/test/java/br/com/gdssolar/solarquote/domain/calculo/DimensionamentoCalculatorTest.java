package br.com.gdssolar.solarquote.domain.calculo;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/**
 * Exemplos oficiais da regra de cálculo. Os mesmos casos estão no teste
 * do frontend (src/utils/dimensionamento.test.js).
 * Rodar: ./mvnw test   (Windows: mvnw.cmd test)
 */
class DimensionamentoCalculatorTest {

    @ParameterizedTest(name = "{0} painéis de {1} Wp → {2} Wp, {3} kWp, {4} kWh ({5} arredondado)")
    @CsvSource({
            "9, 550, 4950, 4.950, 628.650, 628.65",
            "9, 615, 5535, 5.535, 702.945, 702.95",
            "3, 550, 1650, 1.650, 209.550, 209.55",
            "9, 715, 6435, 6.435, 817.245, 817.25",
            "1, 425,  425, 0.425,  53.975,  53.98",
    })
    void calculaConformeExemplosOficiais(int quantidade, int potenciaWp, long totalWp,
                                         String kwp, String geracao, String geracaoArredondada) {
        Dimensionamento resultado = DimensionamentoCalculator.calcular(quantidade, potenciaWp);

        assertThat(resultado.potenciaTotalWp()).isEqualTo(totalWp);
        assertThat(resultado.potenciaKwp()).isEqualByComparingTo(kwp);
        assertThat(resultado.potenciaKwp().scale()).isEqualTo(3);
        assertThat(resultado.geracaoMensalKwh()).isEqualByComparingTo(geracao);
        assertThat(resultado.geracaoMensalKwhArredondada()).isEqualTo(new BigDecimal(geracaoArredondada));
    }

    @Test
    void recusaQuantidadeZeroOuNegativa() {
        assertThatThrownBy(() -> DimensionamentoCalculator.calcular(0, 550))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> DimensionamentoCalculator.calcular(-1, 550))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void recusaPotenciaInvalida() {
        assertThatThrownBy(() -> DimensionamentoCalculator.calcular(9, 0))
                .isInstanceOf(IllegalArgumentException.class);
    }
}
