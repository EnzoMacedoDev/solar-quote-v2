package br.com.gdssolar.solarquote.pdf;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.text.DecimalFormat;
import java.text.DecimalFormatSymbols;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

/**
 * Formatação brasileira usada no PDF. Mesmas regras do frontend:
 * kWp com 3 casas, kWh com 2 casas (arredondando para cima no meio), moeda em R$.
 */
public final class FormatoBr {

    private static final Locale BRASIL = Locale.of("pt", "BR");
    private static final ZoneId FUSO = ZoneId.of("America/Sao_Paulo");
    private static final DateTimeFormatter DATA = DateTimeFormatter.ofPattern("dd/MM/yyyy").withZone(FUSO);

    private FormatoBr() {
    }

    /** 1700 → "R$ 1.700,00" */
    public static String moeda(BigDecimal valor) {
        return valor == null ? "—" : "R$ " + numero(valor, 2);
    }

    /** 5.535 → "5,535 kWp" */
    public static String kwp(BigDecimal valor) {
        return numero(valor, 3) + " kWp";
    }

    /** 702.945 → "702,95 kWh" */
    public static String kwh(BigDecimal valor) {
        return numero(valor, 2) + " kWh";
    }

    /** 10 → "10" · 2.5 → "2,5" · 1.25 → "1,25" */
    public static String quantidade(BigDecimal valor) {
        BigDecimal limpo = valor.stripTrailingZeros();
        return numero(limpo, Math.max(limpo.scale(), 0));
    }

    public static String data(Instant instante) {
        return DATA.format(instante);
    }

    public static String hoje() {
        return DATA.format(Instant.now());
    }

    /** Arredonda HALF_UP e formata com separador de milhar "." e decimal ",". */
    static String numero(BigDecimal valor, int casas) {
        DecimalFormat formato = new DecimalFormat(casas == 0 ? "#,##0" : "#,##0." + "0".repeat(casas),
                DecimalFormatSymbols.getInstance(BRASIL));
        return formato.format(valor.setScale(casas, RoundingMode.HALF_UP));
    }
}
