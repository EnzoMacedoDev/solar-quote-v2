package br.com.gdssolar.solarquote.pdf;

import br.com.gdssolar.solarquote.domain.enums.StatusOrcamento;
import br.com.gdssolar.solarquote.dto.orcamento.OrcamentoDetalheResponse;
import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Gera PDFs de exemplo em backend/target/ para conferir o visual:
 *   target/orcamento-exemplo.pdf        (igual ao modelo da GDS)
 *   target/orcamento-muitos-itens.pdf   (ocupa mais de uma página)
 * Rodar: ./mvnw test   (Windows: mvnw.cmd test)
 */
class PdfOrcamentoServiceTest {

    private final PdfOrcamentoService servico = new PdfOrcamentoService();

    @Test
    void geraPdfDoModelo() throws IOException {
        var itens = List.of(
                item("Estrutura fixação - PERFIL", "3", null),
                item("Material elétrico/DPS/Disjuntores", "10", "kit"),
                item("Eletrodutos/Componentes", "10", "kit"));

        byte[] pdf = servico.gerar(orcamento(itens, new BigDecimal("1700"), new BigDecimal("1000")));

        assertThat(new String(pdf, 0, 5)).isEqualTo("%PDF-");
        Files.write(Path.of("target", "orcamento-exemplo.pdf"), pdf);
    }

    @Test
    void geraPdfComMuitosItensESemValoresDePagamento() throws IOException {
        List<OrcamentoDetalheResponse.Item> itens = new ArrayList<>();
        for (int i = 1; i <= 30; i++) {
            itens.add(item("Item adicional de teste número " + i, "2.5", "m"));
        }

        byte[] pdf = servico.gerar(orcamento(itens, null, null));

        assertThat(new String(pdf, 0, 5)).isEqualTo("%PDF-");
        Files.write(Path.of("target", "orcamento-muitos-itens.pdf"), pdf);
    }

    private static OrcamentoDetalheResponse.Item item(String descricao, String quantidade, String unidade) {
        return new OrcamentoDetalheResponse.Item(1L, descricao, new BigDecimal(quantidade), unidade);
    }

    private static OrcamentoDetalheResponse orcamento(List<OrcamentoDetalheResponse.Item> itens,
                                                      BigDecimal entrada, BigDecimal instalacao) {
        var sistema = new OrcamentoDetalheResponse.Sistema(
                1L, "Ronma Solar 550 Wp", "RONMA SOLAR", 550, new BigDecimal("461.45"),
                3, 1650L, new BigDecimal("1.650"), new BigDecimal("209.550"));
        return new OrcamentoDetalheResponse(
                1L, "ORC-2026-0001", 1L, "Paulo Marcos Antunes Scartezini", "GOIÂNIA - GO",
                StatusOrcamento.EM_ELABORACAO, sistema, itens,
                entrada, instalacao, new BigDecimal("2700"),
                "Enzo Macedo", Instant.parse("2026-08-11T13:00:00Z"), Instant.now());
    }
}
