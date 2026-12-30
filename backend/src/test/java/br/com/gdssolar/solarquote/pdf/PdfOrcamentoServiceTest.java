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
 *   target/orcamento-exemplo.pdf        (igual ao modelo da GDS, com oferta)
 *   target/orcamento-sem-oferta.pdf     (sem valor "De", com entrada e instalação)
 *   target/orcamento-muitos-itens.pdf   (tabela ocupa mais de uma página, oferta "Promoção")
 * Rodar: ./mvnw test   (Windows: mvnw.cmd test)
 */
class PdfOrcamentoServiceTest {

    private final PdfOrcamentoService servico = new PdfOrcamentoService();

    private static final List<OrcamentoDetalheResponse.Item> ITENS_DO_MODELO = List.of(
            item("Inversor AUXSOL/SAJ 20 KW", "1", null),
            item("Estrutura fixação - PERFIL", "41", null),
            item("Material elétrico/DPS/Disjuntores", "10", "Kit"),
            item("Eletrodutos/Componentes", "10", "Kit"));

    @Test
    void geraPdfDoModeloComOferta() throws IOException {
        byte[] pdf = servico.gerar(orcamento("Shirley", ITENS_DO_MODELO,
                null, null, "45900", "49572", "BLACK FRIDAY"));
        salvar(pdf, "orcamento-exemplo.pdf");
    }

    @Test
    void geraPdfSemOfertaComEntradaEInstalacao() throws IOException {
        byte[] pdf = servico.gerar(orcamento("Paulo Marcos Antunes Scartezini", ITENS_DO_MODELO,
                "1700", "1000", "45900", null, null));
        salvar(pdf, "orcamento-sem-oferta.pdf");
    }

    @Test
    void geraPdfComMuitosItens() throws IOException {
        List<OrcamentoDetalheResponse.Item> itens = new ArrayList<>();
        for (int i = 1; i <= 30; i++) {
            itens.add(item("Item adicional de teste número " + i, "2.5", "m"));
        }
        byte[] pdf = servico.gerar(orcamento("Shirley", itens, "5000", null, "45900", "49572", "PROMOÇÃO"));
        salvar(pdf, "orcamento-muitos-itens.pdf");
    }

    private static void salvar(byte[] pdf, String nome) throws IOException {
        assertThat(new String(pdf, 0, 5)).isEqualTo("%PDF-");
        Files.write(Path.of("target", nome), pdf);
    }

    private static OrcamentoDetalheResponse.Item item(String descricao, String quantidade, String unidade) {
        return new OrcamentoDetalheResponse.Item(1L, descricao, new BigDecimal(quantidade), unidade);
    }

    private static BigDecimal valor(String texto) {
        return texto == null ? null : new BigDecimal(texto);
    }

    private static OrcamentoDetalheResponse orcamento(String cliente, List<OrcamentoDetalheResponse.Item> itens,
                                                      String entrada, String instalacao, String total,
                                                      String semDesconto, String nomeOferta) {
        var sistema = new OrcamentoDetalheResponse.Sistema(
                1L, "OSDA 620 W bifacial", "OSDA", 620, new BigDecimal("700.00"),
                41, 25420L, new BigDecimal("25.420"), new BigDecimal("3228.340"));
        return new OrcamentoDetalheResponse(
                1L, "ORC-2026-0042", 1L, cliente, "Goiânia - GO", "62999998888", true,
                StatusOrcamento.NAO_ENVIADO, sistema, itens,
                valor(entrada), valor(instalacao), valor(total), valor(semDesconto), nomeOferta,
                "Enzo Macedo", Instant.parse("2026-12-14T13:00:00Z"), Instant.now());
    }
}
