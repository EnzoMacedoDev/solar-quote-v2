package br.com.gdssolar.solarquote.pdf;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;

class FormatoBrTest {

    @Test
    void formataComoNoSistema() {
        assertThat(FormatoBr.kwh(new BigDecimal("702.945"))).isEqualTo("702,95 kWh");
        assertThat(FormatoBr.kwh(new BigDecimal("209.550"))).isEqualTo("209,55 kWh");
        assertThat(FormatoBr.kwp(new BigDecimal("1.650"))).isEqualTo("1,650 kWp");
        assertThat(FormatoBr.moeda(new BigDecimal("1700"))).isEqualTo("R$ 1.700,00");
        assertThat(FormatoBr.moeda(new BigDecimal("1234567.5"))).isEqualTo("R$ 1.234.567,50");
        assertThat(FormatoBr.moeda(null)).isEqualTo("—");
    }

    @Test
    void quantidadeSemCasasDesnecessarias() {
        assertThat(FormatoBr.quantidade(new BigDecimal("10.00"))).isEqualTo("10");
        assertThat(FormatoBr.quantidade(new BigDecimal("2.50"))).isEqualTo("2,5");
        assertThat(FormatoBr.quantidade(new BigDecimal("1.25"))).isEqualTo("1,25");
        assertThat(FormatoBr.quantidade(new BigDecimal("1000"))).isEqualTo("1.000");
    }
}
