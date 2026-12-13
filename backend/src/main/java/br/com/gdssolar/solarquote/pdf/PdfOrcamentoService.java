package br.com.gdssolar.solarquote.pdf;

import br.com.gdssolar.solarquote.dto.orcamento.OrcamentoDetalheResponse;
import org.openpdf.text.Chunk;
import org.openpdf.text.Document;
import org.openpdf.text.DocumentException;
import org.openpdf.text.Element;
import org.openpdf.text.Image;
import org.openpdf.text.PageSize;
import org.openpdf.text.Paragraph;
import org.openpdf.text.Phrase;
import org.openpdf.text.Rectangle;
import org.openpdf.text.pdf.ColumnText;
import org.openpdf.text.pdf.PdfContentByte;
import org.openpdf.text.pdf.PdfPCell;
import org.openpdf.text.pdf.PdfPTable;
import org.openpdf.text.pdf.PdfPageEventHelper;
import org.openpdf.text.pdf.PdfWriter;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;

import static br.com.gdssolar.solarquote.pdf.EstiloPdf.*;

/**
 * Gera o PDF do orçamento no modelo da GDS Solar:
 * cabeçalho e rodapé com a identidade visual, destaques de geração e potência,
 * dados do cliente, tabela de equipamentos e bloco de pagamento.
 */
@Service
public class PdfOrcamentoService {

    private static final Logger log = LoggerFactory.getLogger(PdfOrcamentoService.class);

    private static final float LARGURA_PAGINA = PageSize.A4.getWidth();
    private static final float ALTURA_PAGINA = PageSize.A4.getHeight();
    private static final float MARGEM_LATERAL = 48f;

    private final byte[] imagemCabecalho;
    private final byte[] imagemRodape;

    public PdfOrcamentoService() {
        this.imagemCabecalho = carregar("pdf/cabecalho.jpg");
        this.imagemRodape = carregar("pdf/rodape.jpg");
    }

    public byte[] gerar(OrcamentoDetalheResponse orcamento) {
        float alturaCabecalho = alturaProporcional(imagemCabecalho, 140f);
        float alturaRodape = alturaProporcional(imagemRodape, 50f);

        Document documento = new Document(PageSize.A4,
                MARGEM_LATERAL, MARGEM_LATERAL, alturaCabecalho + 26, alturaRodape + 26);

        try (ByteArrayOutputStream saida = new ByteArrayOutputStream()) {
            PdfWriter writer = PdfWriter.getInstance(documento, saida);
            writer.setPageEvent(new MolduraPagina(alturaCabecalho, alturaRodape));

            documento.addTitle("Orçamento " + orcamento.codigo());
            documento.addAuthor("GDS Solar");
            documento.addCreator("SolarQuote");
            documento.open();

            documento.add(titulo(orcamento));
            documento.add(destaques(orcamento));
            documento.add(dadosCliente(orcamento));
            documento.add(tituloSecao("EQUIPAMENTOS", "Componentes do Gerador Fotovoltaico"));
            documento.add(tabelaEquipamentos(orcamento));
            documento.add(tituloSecao("PAGAMENTO", null));
            documento.add(pagamento(orcamento));

            documento.close();
            return saida.toByteArray();
        } catch (DocumentException | IOException e) {
            throw new IllegalStateException("Falha ao gerar o PDF do orçamento " + orcamento.codigo(), e);
        }
    }

    // ---------------------------------------------------------------- blocos

    private PdfPTable titulo(OrcamentoDetalheResponse o) throws DocumentException {
        PdfPTable tabela = new PdfPTable(2);
        tabela.setWidthPercentage(100);
        tabela.setWidths(new float[]{60, 40});
        tabela.setSpacingAfter(16);

        PdfPCell esquerda = celulaSemBorda();
        esquerda.addElement(new Paragraph("PROPOSTA COMERCIAL", TITULO));
        esquerda.addElement(new Paragraph(o.codigo(), CODIGO));
        tabela.addCell(esquerda);

        PdfPCell direita = celulaSemBorda();
        direita.setHorizontalAlignment(Element.ALIGN_RIGHT);
        direita.setVerticalAlignment(Element.ALIGN_BOTTOM);
        direita.setPhrase(new Phrase("Emitido em " + FormatoBr.hoje(), CODIGO));
        tabela.addCell(direita);
        return tabela;
    }

    private PdfPTable destaques(OrcamentoDetalheResponse o) throws DocumentException {
        PdfPTable tabela = new PdfPTable(3);
        tabela.setWidthPercentage(100);
        tabela.setWidths(new float[]{48, 4, 48});
        tabela.setSpacingAfter(18);

        tabela.addCell(cartaoDestaque("Geração mensal estimada", FormatoBr.kwh(o.sistema().geracaoMensalKwh())));
        tabela.addCell(celulaSemBorda());
        tabela.addCell(cartaoDestaque("Gerador (potência do sistema)", FormatoBr.kwp(o.sistema().potenciaKwp())));
        return tabela;
    }

    private PdfPTable dadosCliente(OrcamentoDetalheResponse o) throws DocumentException {
        PdfPTable tabela = new PdfPTable(1);
        tabela.setWidthPercentage(100);
        tabela.setSpacingAfter(22);

        PdfPCell celula = celulaSemBorda();
        celula.setBorder(Rectangle.LEFT);
        celula.setBorderColorLeft(VERDE_TABELA);
        celula.setBorderWidthLeft(3f);
        celula.setPaddingLeft(12);
        celula.addElement(linhaRotulada("Cliente: ", o.clienteNome()));
        celula.addElement(linhaRotulada("Local: ", o.localInstalacao()));
        celula.addElement(linhaRotulada("Data: ", FormatoBr.data(o.criadoEm())));
        tabela.addCell(celula);
        return tabela;
    }

    private Paragraph tituloSecao(String titulo, String subtitulo) {
        Paragraph paragrafo = new Paragraph(titulo, SECAO);
        paragrafo.setAlignment(Element.ALIGN_CENTER);
        if (subtitulo != null) {
            paragrafo.add(Chunk.NEWLINE);
            paragrafo.add(new Chunk(subtitulo, SECAO_SUBTITULO));
        }
        paragrafo.setSpacingAfter(8);
        return paragrafo;
    }

    private PdfPTable tabelaEquipamentos(OrcamentoDetalheResponse o) throws DocumentException {
        PdfPTable tabela = new PdfPTable(2);
        tabela.setWidthPercentage(100);
        tabela.setWidths(new float[]{68, 32});
        tabela.setHeaderRows(1);
        tabela.setSpacingAfter(26);

        tabela.addCell(celulaCabecalho("ITENS"));
        tabela.addCell(celulaCabecalho("QUANTIDADE"));

        var sistema = o.sistema();
        tabela.addCell(celulaItem("Módulos fotovoltaicos " + sistema.painelNome()));
        tabela.addCell(celulaItem(String.valueOf(sistema.quantidadePaineis())));

        for (OrcamentoDetalheResponse.Item item : o.itens()) {
            String quantidade = FormatoBr.quantidade(item.quantidade())
                    + (item.unidade() == null ? "" : " " + item.unidade());
            tabela.addCell(celulaItem(item.descricao()));
            tabela.addCell(celulaItem(quantidade));
        }
        return tabela;
    }

    /**
     * Mostra entrada e valor na instalação, como no modelo da GDS.
     * Se nenhum dos dois foi informado, mostra o valor total para o bloco não ficar vazio.
     */
    private PdfPTable pagamento(OrcamentoDetalheResponse o) throws DocumentException {
        Paragraph aviso = new Paragraph("AS FORMAS DE PAGAMENTO SÃO NEGOCIADAS DIRETAMENTE COM O VENDEDOR", AVISO);
        aviso.setAlignment(Element.ALIGN_CENTER);

        PdfPTable caixa = new PdfPTable(1);
        caixa.setWidthPercentage(62);
        PdfPCell conteudo = new PdfPCell();
        conteudo.setBackgroundColor(BRANCO);
        conteudo.setBorderColor(PRETO);
        conteudo.setBorderWidth(0.8f);
        conteudo.setPadding(14);
        conteudo.setPaddingBottom(18);
        if (o.valorEntrada() != null) {
            conteudo.addElement(new Paragraph("Entrada: " + FormatoBr.moeda(o.valorEntrada()), PAGAMENTO));
        }
        if (o.valorInstalacao() != null) {
            conteudo.addElement(new Paragraph("Na instalação: " + FormatoBr.moeda(o.valorInstalacao()), PAGAMENTO));
        }
        if (o.valorEntrada() == null && o.valorInstalacao() == null) {
            conteudo.addElement(new Paragraph("Valor: " + FormatoBr.moeda(o.valorTotal()), PAGAMENTO));
        }
        caixa.addCell(conteudo);

        PdfPTable faixa = new PdfPTable(1);
        faixa.setWidthPercentage(100);
        PdfPCell avisoCelula = celulaSemBorda();
        avisoCelula.addElement(aviso);
        avisoCelula.setPaddingBottom(6);
        faixa.addCell(avisoCelula);

        PdfPCell fundo = new PdfPCell(caixa);
        fundo.setBackgroundColor(VERDE_LIMAO);
        fundo.setBorder(Rectangle.NO_BORDER);
        fundo.setPadding(14);
        faixa.addCell(fundo);
        return faixa;
    }

    // ---------------------------------------------------------------- células

    private static PdfPCell celulaSemBorda() {
        PdfPCell celula = new PdfPCell();
        celula.setBorder(Rectangle.NO_BORDER);
        celula.setPadding(0);
        return celula;
    }

    private static PdfPCell cartaoDestaque(String rotulo, String valor) {
        PdfPCell celula = new PdfPCell();
        celula.setBorder(Rectangle.NO_BORDER);
        celula.setBackgroundColor(VERDE_CLARO);
        celula.setPadding(14);
        celula.setPaddingTop(10);
        celula.addElement(new Paragraph(rotulo, DESTAQUE_ROTULO));
        celula.addElement(new Paragraph(valor, DESTAQUE_VALOR));
        return celula;
    }

    private static Paragraph linhaRotulada(String rotulo, String valor) {
        Paragraph paragrafo = new Paragraph();
        paragrafo.add(new Chunk(rotulo, ROTULO_FORTE));
        paragrafo.add(new Chunk(valor, VALOR));
        paragrafo.setSpacingAfter(2);
        return paragrafo;
    }

    private static PdfPCell celulaCabecalho(String texto) {
        PdfPCell celula = new PdfPCell(new Phrase(texto, TABELA_CABECALHO));
        celula.setBackgroundColor(VERDE_TABELA);
        celula.setBorderColor(PRETO);
        celula.setBorderWidth(0.7f);
        celula.setHorizontalAlignment(Element.ALIGN_CENTER);
        celula.setVerticalAlignment(Element.ALIGN_MIDDLE);
        celula.setMinimumHeight(30);
        return celula;
    }

    private static PdfPCell celulaItem(String texto) {
        PdfPCell celula = new PdfPCell(new Phrase(texto, TABELA_CELULA));
        celula.setBorderColor(PRETO);
        celula.setBorderWidth(0.7f);
        celula.setHorizontalAlignment(Element.ALIGN_CENTER);
        celula.setVerticalAlignment(Element.ALIGN_MIDDLE);
        celula.setPaddingTop(7);
        celula.setPaddingBottom(9);
        celula.setPaddingLeft(8);
        celula.setPaddingRight(8);
        return celula;
    }

    // ---------------------------------------------------------------- moldura

    /** Desenha cabeçalho e rodapé (imagens da GDS) e o número da página em todas as páginas. */
    private final class MolduraPagina extends PdfPageEventHelper {

        private final float alturaCabecalho;
        private final float alturaRodape;

        MolduraPagina(float alturaCabecalho, float alturaRodape) {
            this.alturaCabecalho = alturaCabecalho;
            this.alturaRodape = alturaRodape;
        }

        @Override
        public void onEndPage(PdfWriter writer, Document document) {
            PdfContentByte fundo = writer.getDirectContentUnder();
            desenhar(fundo, imagemCabecalho, ALTURA_PAGINA - alturaCabecalho, alturaCabecalho, VERDE_LIMAO);
            desenhar(fundo, imagemRodape, 0, alturaRodape, VERDE_ESCURO);

            ColumnText.showTextAligned(writer.getDirectContent(), Element.ALIGN_LEFT,
                    new Phrase("Página " + writer.getPageNumber() + "  ·  Gerado pelo SolarQuote", RODAPE),
                    MARGEM_LATERAL, alturaRodape / 2 - 3, 0);
        }

        /** Desenha a imagem na largura da página; sem imagem, pinta uma faixa da cor da marca. */
        private void desenhar(PdfContentByte cb, byte[] imagem, float y, float altura, Color corReserva) {
            try {
                if (imagem != null) {
                    Image figura = Image.getInstance(imagem);
                    figura.scaleAbsolute(LARGURA_PAGINA, altura);
                    figura.setAbsolutePosition(0, y);
                    cb.addImage(figura);
                    return;
                }
            } catch (DocumentException | IOException e) {
                log.warn("Não foi possível desenhar imagem do PDF: {}", e.getMessage());
            }
            cb.saveState();
            cb.setColorFill(corReserva);
            cb.rectangle(0, y, LARGURA_PAGINA, altura);
            cb.fill();
            cb.restoreState();
        }
    }

    // ---------------------------------------------------------------- recursos

    /** Altura da imagem quando esticada na largura da página (ou a altura padrão, se faltar a imagem). */
    private static float alturaProporcional(byte[] imagem, float padrao) {
        if (imagem == null) {
            return padrao;
        }
        try {
            Image figura = Image.getInstance(imagem);
            return LARGURA_PAGINA * figura.getHeight() / figura.getWidth();
        } catch (DocumentException | IOException e) {
            return padrao;
        }
    }

    private static byte[] carregar(String caminho) {
        try (InputStream entrada = new ClassPathResource(caminho).getInputStream()) {
            return entrada.readAllBytes();
        } catch (IOException e) {
            log.warn("Imagem do PDF não encontrada ({}). O PDF será gerado com faixas de cor.", caminho);
            return null;
        }
    }
}
