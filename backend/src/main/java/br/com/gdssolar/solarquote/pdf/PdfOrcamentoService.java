package br.com.gdssolar.solarquote.pdf;

import br.com.gdssolar.solarquote.dto.orcamento.OrcamentoDetalheResponse;
import org.openpdf.text.Chunk;
import org.openpdf.text.Document;
import org.openpdf.text.DocumentException;
import org.openpdf.text.Element;
import org.openpdf.text.Font;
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
import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import static br.com.gdssolar.solarquote.pdf.EstiloPdf.*;

/**
 * Gera o PDF do orçamento no modelo de 7 páginas da GDS Solar:
 * <ol>
 *   <li>Capa: geração, gerador, cliente, local e data;</li>
 *   <li>Equipamentos e oferta (a tabela pode ocupar mais de uma página);</li>
 *   <li>Preço, resumo da proposta e parcelamento;</li>
 *   <li>Componentes do sistema fotovoltaico;</li>
 *   <li>Sobre nós e projetos;</li>
 *   <li>Incluso na proposta;</li>
 *   <li>Serviços, termos e validade.</li>
 * </ol>
 * As páginas 4 a 7 têm texto fixo da empresa. As coordenadas são medidas do topo da página.
 */
@Service
public class PdfOrcamentoService {

    private static final Logger log = LoggerFactory.getLogger(PdfOrcamentoService.class);

    private static final float LARGURA = PageSize.A4.getWidth();
    private static final float ALTURA = PageSize.A4.getHeight();
    private static final float MARGEM = 40f;
    private static final float LARGURA_UTIL = LARGURA - 2 * MARGEM;

    private static final String OFERTA_PADRAO = "OFERTA ESPECIAL";

    private static final List<String> IMAGENS = List.of(
            "capa.jpg", "cabecalho.jpg", "rodape.jpg", "instaladores.jpg", "pin.png",
            "bandeiras.jpg", "casa.jpg", "projeto1.jpg", "projeto2.jpg", "projeto3.jpg",
            "icone-modulo.jpg", "icone-inversor.jpg", "icone-estrutura.jpg",
            "icone-instalacao.jpg", "icone-garantia.jpg", "servicos.jpg");

    private final Map<String, byte[]> imagens = new HashMap<>();
    private final float alturaCapa;
    private final float alturaCabecalho;
    private final float alturaRodape;

    public PdfOrcamentoService() {
        for (String nome : IMAGENS) {
            byte[] bytes = carregar("pdf/" + nome);
            if (bytes != null) {
                imagens.put(nome, bytes);
            }
        }
        this.alturaCapa = alturaNaLarguraDaPagina("capa.jpg", 187f);
        this.alturaCabecalho = alturaNaLarguraDaPagina("cabecalho.jpg", 149f);
        this.alturaRodape = alturaNaLarguraDaPagina("rodape.jpg", 60f);
    }

    public byte[] gerar(OrcamentoDetalheResponse orcamento) {
        Document documento = new Document(PageSize.A4, MARGEM, MARGEM, alturaCabecalho + 24, alturaRodape + 22);

        try (ByteArrayOutputStream saida = new ByteArrayOutputStream()) {
            PdfWriter writer = PdfWriter.getInstance(documento, saida);
            writer.setPageEvent(new MolduraPagina(orcamento.codigo()));

            documento.addTitle("Orçamento " + orcamento.codigo() + " - " + orcamento.clienteNome());
            documento.addAuthor("GDS Solar");
            documento.addCreator("SolarQuote");
            documento.open();

            PdfContentByte cb = writer.getDirectContent();

            // 1. Capa
            capa(cb, orcamento);
            novaPagina(documento, writer);

            // 2 e 3. Equipamentos, oferta, preço e proposta (texto corrido)
            equipamentos(documento, orcamento);
            oferta(documento, orcamento);
            preco(documento, orcamento);
            proposta(documento, orcamento);
            parcelamento(documento);

            // 4 a 7. Páginas institucionais
            novaPagina(documento, writer);
            componentesDoSistema(cb);
            novaPagina(documento, writer);
            sobreNos(cb);
            novaPagina(documento, writer);
            inclusoNaProposta(cb);
            novaPagina(documento, writer);
            servicosETermos(cb);

            documento.close();
            return saida.toByteArray();
        } catch (DocumentException | IOException e) {
            throw new IllegalStateException("Falha ao gerar o PDF do orçamento " + orcamento.codigo(), e);
        }
    }

    // =================================================================== 1. capa

    private void capa(PdfContentByte cb, OrcamentoDetalheResponse o) {
        var sistema = o.sistema();

        texto(cb, paragrafo("ORÇAMENTO", CAPA_TITULO, Element.ALIGN_LEFT), 36, 232, 330, 50);
        texto(cb, paragrafo("Nº " + o.codigo(), CAPA_CODIGO, Element.ALIGN_LEFT), 38, 276, 330, 16);

        Paragraph medidas = new Paragraph();
        medidas.setLeading(27);
        medidas.add(new Chunk("Geração: " + FormatoBr.numero(sistema.geracaoMensalKwh(), 2) + " ", CAPA_MEDIDA));
        medidas.add(new Chunk("kWh", CAPA_MEDIDA_UNIDADE));
        medidas.add(Chunk.NEWLINE);
        medidas.add(new Chunk("Gerador: " + FormatoBr.numero(sistema.potenciaKwp(), 3) + " ", CAPA_MEDIDA));
        medidas.add(new Chunk("kWp", CAPA_MEDIDA_UNIDADE));
        texto(cb, medidas, 36, 318, 360, 70);

        // Caixa "Economia de até 90% na sua conta!"
        retanguloArredondado(cb, 37, 425, 196, 122, 12, VERDE_ECONOMIA, new Color(0x9C, 0xC7, 0x7E), 0.8f);
        Paragraph economia = new Paragraph();
        economia.setLeading(31);
        economia.add(new Chunk("ECONOMIA DE", CAPA_ECONOMIA));
        economia.add(Chunk.NEWLINE);
        economia.add(new Chunk("ATÉ ", CAPA_ECONOMIA));
        economia.add(new Chunk("90%", CAPA_ECONOMIA_FORTE));
        economia.add(new Chunk(" NA SUA", CAPA_ECONOMIA));
        economia.add(Chunk.NEWLINE);
        economia.add(new Chunk("CONTA!", CAPA_ECONOMIA));
        texto(cb, economia, 85, 442, 140, 105);

        imagem(cb, "instaladores.jpg", 316, 386, 202, 220);

        // Cliente e local podem quebrar linha; a data fica fixa embaixo
        Paragraph dados = new Paragraph();
        dados.setLeading(23);
        dados.add(new Chunk("Cliente: " + o.clienteNome(), CAPA_DADO));
        dados.add(Chunk.NEWLINE);
        dados.add(new Chunk("Local: " + o.localInstalacao(), CAPA_DADO));
        texto(cb, dados, 41, 618, 255, 82);
        texto(cb, paragrafo("Data: " + FormatoBr.data(o.criadoEm()), CAPA_DADO, Element.ALIGN_LEFT), 41, 708, 255, 20);

        Paragraph atendimento = paragrafo("Atendimento em Goiânia e\nregião!", CAPA_ATENDIMENTO, Element.ALIGN_RIGHT);
        atendimento.setLeading(20);
        texto(cb, atendimento, 290, 690, 220, 44);
        imagem(cb, "pin.png", 517, 678, 32, 48);
    }

    // =================================================================== 2. equipamentos

    private void equipamentos(Document documento, OrcamentoDetalheResponse o) {
        documento.add(tituloCentralizado("EQUIPAMENTOS", TITULO_PAGINA, 0, 2));
        documento.add(tituloCentralizado("Componentes do Gerador Fotovoltaico", SUBTITULO_PAGINA, 0, 8));

        PdfPTable tabela = new PdfPTable(2);
        tabela.setWidthPercentage(82);
        tabela.setWidths(new float[]{66, 34});
        tabela.setHeaderRows(1);
        tabela.setSpacingAfter(30);

        tabela.addCell(celulaCabecalho("ITENS"));
        tabela.addCell(celulaCabecalho("QUANTIDADE"));

        var sistema = o.sistema();
        tabela.addCell(celulaItem("Módulos fotovoltaicos " + sistema.painelNome()));
        tabela.addCell(celulaItem(String.valueOf(sistema.quantidadePaineis())));

        for (OrcamentoDetalheResponse.Item item : o.itens()) {
            String quantidade = FormatoBr.quantidade(item.quantidade())
                    + (item.unidade() == null || item.unidade().isBlank() ? "" : " " + item.unidade());
            tabela.addCell(celulaItem(item.descricao()));
            tabela.addCell(celulaItem(quantidade));
        }
        documento.add(tabela);
    }

    // =================================================================== oferta e preço

    /** Faixa da oferta e "De R$ X". Só aparece quando o orçamento tem valor sem desconto. */
    private void oferta(Document documento, OrcamentoDetalheResponse o) {
        if (!temOferta(o)) {
            return;
        }
        String nome = nomeOferta(o);

        PdfPTable bloco = blocoCentral(88);

        // Faixa grafite em cima, um pouco mais larga que a verde (como no modelo)
        PdfPCell faixa = celulaVazia(GRAFITE, 24);
        bloco.addCell(faixa);

        PdfPTable verde = blocoCentral(97);
        PdfPCell banner = new PdfPCell();
        banner.setBorder(Rectangle.NO_BORDER);
        banner.setBackgroundColor(VERDE_FLORESTA);
        banner.setPaddingTop(22);
        banner.setPaddingBottom(22);
        banner.addElement(paragrafo(nome, OFERTA_TITULO, Element.ALIGN_CENTER));
        Paragraph sub = paragrafo(nome.equals(OFERTA_PADRAO) ? "GDS SOLAR" : "GDS SOLAR • OFERTA ESPECIAL",
                OFERTA_SUBTITULO, Element.ALIGN_CENTER);
        sub.setSpacingBefore(8);
        banner.addElement(sub);
        verde.addCell(banner);
        bloco.addCell(semBorda(verde));

        PdfPCell chamada = celulaSemBorda();
        chamada.setPaddingTop(16);
        chamada.addElement(paragrafo("ENERGIA SOLAR COM CONDIÇÃO ESPECIAL!", OFERTA_CHAMADA, Element.ALIGN_CENTER));
        Paragraph apoio = paragrafo(fraseDaOferta(nome), OFERTA_APOIO, Element.ALIGN_CENTER);
        apoio.setSpacingBefore(4);
        chamada.addElement(apoio);
        chamada.setPaddingBottom(14);
        bloco.addCell(chamada);

        PdfPTable caixaDe = blocoCentral(92);
        PdfPCell de = celulaCaixaPreco();
        de.setPaddingTop(10);
        de.setPaddingBottom(14);
        Paragraph textoDe = new Paragraph();
        textoDe.setAlignment(Element.ALIGN_CENTER);
        textoDe.add(new Chunk("De R$ ", PRECO_DE));
        Chunk valorDe = new Chunk(FormatoBr.numero(o.valorSemDesconto(), 2), PRECO_DE);
        valorDe.setUnderline(CINZA_RISCADO, 1.6f, 0, 6.5f, 0, PdfContentByte.LINE_CAP_BUTT);
        textoDe.add(valorDe);
        de.addElement(textoDe);
        caixaDe.addCell(de);
        bloco.addCell(semBorda(caixaDe));

        bloco.setKeepTogether(true);
        bloco.setSpacingAfter(14);
        documento.add(bloco);
    }

    /** "Por apenas R$ total / Economize R$ X" (com oferta) ou "Investimento R$ total" (sem oferta). */
    private void preco(Document documento, OrcamentoDetalheResponse o) {
        PdfPTable caixa = blocoCentral(84);
        PdfPCell celula = celulaCaixaPreco();
        celula.setPaddingTop(10);
        celula.setPaddingBottom(16);

        celula.addElement(paragrafo(temOferta(o) ? "POR APENAS" : "INVESTIMENTO", PRECO_ROTULO, Element.ALIGN_CENTER));
        Paragraph valor = paragrafo(FormatoBr.moeda(o.valorTotal()), PRECO_VALOR, Element.ALIGN_CENTER);
        valor.setLeading(42);
        celula.addElement(valor);

        if (temOferta(o)) {
            BigDecimal economia = o.valorSemDesconto().subtract(o.valorTotal());
            Paragraph texto = paragrafo("ECONOMIZE " + FormatoBr.moeda(economia), PRECO_ECONOMIA, Element.ALIGN_CENTER);
            texto.setSpacingBefore(4);
            celula.addElement(texto);
        }

        Paragraph pagamento = condicoesDePagamento(o);
        if (pagamento != null) {
            celula.addElement(pagamento);
        }
        caixa.addCell(celula);
        caixa.setKeepTogether(true);
        caixa.setSpacingAfter(22);
        documento.add(caixa);
    }

    /** Entrada e valor na instalação, quando informados. */
    private static Paragraph condicoesDePagamento(OrcamentoDetalheResponse o) {
        if (o.valorEntrada() == null && o.valorInstalacao() == null) {
            return null;
        }
        Paragraph p = new Paragraph();
        p.setAlignment(Element.ALIGN_CENTER);
        p.setSpacingBefore(10);
        if (o.valorEntrada() != null) {
            p.add(new Chunk("Entrada: ", PRECO_PAGAMENTO));
            p.add(new Chunk(FormatoBr.moeda(o.valorEntrada()), PRECO_PAGAMENTO_FORTE));
        }
        if (o.valorEntrada() != null && o.valorInstalacao() != null) {
            p.add(new Chunk("     •     ", PRECO_PAGAMENTO));
        }
        if (o.valorInstalacao() != null) {
            p.add(new Chunk("Na instalação: ", PRECO_PAGAMENTO));
            p.add(new Chunk(FormatoBr.moeda(o.valorInstalacao()), PRECO_PAGAMENTO_FORTE));
        }
        return p;
    }

    // =================================================================== 3. proposta

    private void proposta(Document documento, OrcamentoDetalheResponse o) {
        PdfPTable bloco = blocoCentral(80);

        PdfPCell titulo = celulaSemBorda();
        titulo.setPaddingBottom(9);
        titulo.addElement(paragrafo("PROPOSTA DE ENERGIA SOLAR", PROPOSTA_TITULO, Element.ALIGN_CENTER));
        bloco.addCell(titulo);

        PdfPTable grade = new PdfPTable(2);
        grade.setWidthPercentage(100);
        grade.addCell(celulaProposta("GERAÇÃO", FormatoBr.kwh(o.sistema().geracaoMensalKwh()), VERDE_FLORESTA));
        grade.addCell(celulaProposta("POTÊNCIA DO GERADOR", FormatoBr.kwp(o.sistema().potenciaKwp()), VERDE_PRECO));
        grade.addCell(celulaProposta("CLIENTE", o.clienteNome(), VERDE_PRECO));
        grade.addCell(celulaProposta("LOCAL", o.localInstalacao(), VERDE_FLORESTA));
        bloco.addCell(semBorda(grade));

        PdfPCell marca = celulaSemBorda();
        marca.setPaddingTop(18);
        marca.addElement(paragrafo("GDS SOLAR", MARCA, Element.ALIGN_CENTER));
        Paragraph slogan = paragrafo("Energia limpa. Economia para você.", OFERTA_APOIO, Element.ALIGN_CENTER);
        slogan.setSpacingBefore(10);
        marca.addElement(slogan);
        bloco.addCell(marca);

        bloco.setKeepTogether(true);
        bloco.setSpacingAfter(34);
        documento.add(bloco);
    }

    private void parcelamento(Document documento) {
        PdfPTable bloco = blocoCentral(84);
        PdfPCell celula = celulaSemBorda();
        Paragraph texto = paragrafo("Parcelamos no cartão em até 18X com as melhores\ntaxas do mercado",
                PARCELAMENTO, Element.ALIGN_CENTER);
        texto.setLeading(25);
        celula.addElement(texto);

        Image bandeiras = figura("bandeiras.jpg");
        if (bandeiras != null) {
            bandeiras.scaleToFit(184, 110);
            Paragraph imagem = new Paragraph(new Chunk(bandeiras, 0, 0, true));
            imagem.setAlignment(Element.ALIGN_CENTER);
            imagem.setSpacingBefore(8);
            celula.addElement(imagem);
        }
        bloco.addCell(celula);
        bloco.setKeepTogether(true);
        documento.add(bloco);
    }

    // =================================================================== 4. componentes

    private void componentesDoSistema(PdfContentByte cb) {
        texto(cb, paragrafo("Componentes do Sistema Fotovoltaico", TITULO_PAGINA, Element.ALIGN_CENTER), MARGEM, 184, LARGURA_UTIL, 30);

        String[][] componentes = {
                {"Painel Fotovoltaico",
                        "Os painéis instalados no telhado captam a energia do sol e a transformam em energia elétrica."},
                {"Inversor",
                        "Converte a energia elétrica gerada pelos painéis para o mesmo formato utilizado pelas distribuidoras de energia."},
                {"Medidor de Energia Bidirecional",
                        "O medidor de energia bidirecional mede tanto o consumo do local como a energia injetada na rede distribuidora."},
                {"Rede da Distribuidora",
                        "Absorve qualquer excedente de energia injetada e fornece energia à noite e nos momentos de geração baixa."}
        };
        float[] topos = {232, 334, 452, 568};

        for (int i = 0; i < componentes.length; i++) {
            float topo = topos[i];
            circuloNumerado(cb, 49, topo + 16, 20, String.valueOf(i + 1));

            Paragraph corpo = new Paragraph(componentes[i][1], fonte(12, Font.NORMAL, CINZA_TEXTO));
            corpo.setLeading(18);
            corpo.setSpacingBefore(6);
            texto(cb, paragrafo(componentes[i][0], TEXTO_CINZA_FORTE, Element.ALIGN_LEFT), 76, topo, 240, 18);
            texto(cb, corpo, 76, topo + 22, 236, 80);
        }

        imagem(cb, "casa.jpg", 322, 318, 262, 214);
    }

    // =================================================================== 5. sobre nós

    private void sobreNos(PdfContentByte cb) {
        texto(cb, paragrafo("Sobre nós", TITULO_PAGINA, Element.ALIGN_CENTER), MARGEM, 166, LARGURA_UTIL, 30);

        Paragraph sobre = paragrafo("A GDS Solar é uma empresa especializada em energia solar, que desenvolve soluções "
                + "tecnológicas no mercado de geração distribuída, para residências, indústrias, empresas e agronegócios. "
                + "Nossa missão é espalhar o benefício do sistema fotovoltaico para o número máximo de pessoas.",
                TEXTO, Element.ALIGN_CENTER);
        sobre.setLeading(15);
        texto(cb, sobre, 44, 204, LARGURA - 88, 60);

        String[][] cartoes = {
                {"NOSSA VISÃO", "Conscientizar essa geração a investir em sustentabilidade."},
                {"NOSSA MISSÃO", "Fazer sempre um trabalho de qualidade para receber muitas indicações."},
                {"NOSSOS VALORES", "Confiança, Responsabilidade, Lealdade, Agilidade e Qualidade."}
        };
        float[] xs = {61, 227, 392};
        for (int i = 0; i < cartoes.length; i++) {
            retanguloArredondado(cb, xs[i], 278, 146, 172, 20, null, VERDE_OLIVA, 2.4f);
            Paragraph corpo = paragrafo(cartoes[i][1], TEXTO, Element.ALIGN_CENTER);
            corpo.setLeading(16);
            texto(cb, paragrafo(cartoes[i][0], TEXTO_FORTE, Element.ALIGN_CENTER), xs[i] + 12, 324, 122, 18);
            texto(cb, corpo, xs[i] + 14, 346, 118, 90);
        }

        texto(cb, paragrafo("Nossos Projetos", TITULO_PAGINA, Element.ALIGN_CENTER), MARGEM, 474, LARGURA_UTIL, 30);
        texto(cb, paragrafo("Layouts", fonte(14, Font.BOLD, PRETO), Element.ALIGN_CENTER), MARGEM, 518, LARGURA_UTIL, 20);

        imagem(cb, "projeto1.jpg", 37, 562, 166, 121);
        imagem(cb, "projeto2.jpg", 224, 562, 162, 121);
        imagem(cb, "projeto3.jpg", 410, 562, 161, 121);
    }

    // =================================================================== 6. incluso

    private void inclusoNaProposta(PdfContentByte cb) {
        texto(cb, paragrafo("Incluso na Proposta:", TITULO_PAGINA, Element.ALIGN_CENTER), MARGEM, 184, LARGURA_UTIL, 30);

        record Incluso(String icone, String titulo, String[] linhas, int linhasFortes, float topo, float alturaIcone) {
        }
        List<Incluso> itens = List.of(
                new Incluso("icone-modulo.jpg", "1. MÓDULOS", new String[]{"Painel fotovoltaico de Captação e", "Geração."}, 0, 214, 84),
                new Incluso("icone-inversor.jpg", "2. INVERSOR", new String[]{"Inversores ou Micro-inversores"}, 0, 302, 60),
                new Incluso("icone-estrutura.jpg", "3. ESTRUTURA", new String[]{"Estrutura de fixação", "Cabos e conectores especiais"}, 0, 370, 62),
                new Incluso("icone-instalacao.jpg", "4. INSTALAÇÃO", new String[]{"Instalação, Projeto, ART e Serviços."}, 0, 452, 62),
                new Incluso("icone-garantia.jpg", "5. GARANTIA",
                        new String[]{"Garantia de 02 anos de mão de obra", "15 anos nos módulos", "12 anos nos inversores"}, 2, 538, 76));

        for (Incluso item : itens) {
            imagem(cb, item.icone(), 14, item.topo() - 14, 86, item.alturaIcone());

            Paragraph p = new Paragraph();
            p.setLeading(17);
            p.add(new Chunk(item.titulo(), INCLUSO_TITULO));
            String[] linhas = item.linhas();
            for (int i = 0; i < linhas.length; i++) {
                boolean forte = i >= linhas.length - item.linhasFortes();
                p.add(Chunk.NEWLINE);
                p.add(new Chunk(linhas[i], forte ? INCLUSO_TITULO : INCLUSO_TEXTO));
            }
            texto(cb, p, 110, item.topo() + 4, 230, 80);
        }

        // Faixa "Atenção" com corte em V na base
        float x = 368, topo = 225, largura = 183, base = 619;
        cb.saveState();
        cb.setColorFill(VERDE_SALVIA);
        cb.moveTo(x, ALTURA - topo);
        cb.lineTo(x + largura, ALTURA - topo);
        cb.lineTo(x + largura, ALTURA - base);
        cb.lineTo(x + largura * 0.5f, ALTURA - (base - 30));
        cb.lineTo(x, ALTURA - base);
        cb.closePath();
        cb.fill();
        cb.restoreState();

        Paragraph atencao = new Paragraph();
        atencao.setAlignment(Element.ALIGN_CENTER);
        atencao.setLeading(19);
        atencao.add(new Chunk("Atenção", INCLUSO_TITULO));
        atencao.add(new Chunk("! A proposta apresentada não inclui eventuais custos ocultos de obra, como: reforço "
                + "estrutural no telhado ou regularização de pendências pré-existentes.", INCLUSO_TEXTO));
        texto(cb, atencao, x + 12, 254, largura - 24, 140);

        Paragraph objetivo = paragrafo("Nosso objetivo é entregar seu projeto pronto para o uso, sem que você precise "
                + "se preocupar com burocracias de concessionárias, normativas do sistema e outros.", INCLUSO_TEXTO, Element.ALIGN_CENTER);
        objetivo.setLeading(19);
        texto(cb, objetivo, x + 12, 422, largura - 24, 150);
    }

    // =================================================================== 7. serviços e termos

    private void servicosETermos(PdfContentByte cb) {
        texto(cb, paragrafo("SERVIÇOS", TITULO_PAGINA, Element.ALIGN_CENTER), MARGEM, 168, LARGURA_UTIL, 30);
        texto(cb, paragrafo("Entenda o passo a passo da sua usina fotovoltaica", SUBTITULO_PAGINA_FORTE, Element.ALIGN_CENTER),
                MARGEM, 197, LARGURA_UTIL, 18);

        String[] passos = {
                "Realização de vistoria e projeto;",
                "Documentação e licenças da distribuidora de energia;",
                "Entrega dos equipamentos;",
                "Instalação dos equipamentos;",
                "Aprovação do sistema junto à distribuidora de energia;",
                "Ligação do sistema e a geração de energia."
        };
        for (int i = 0; i < passos.length; i++) {
            texto(cb, paragrafo((i + 1) + ".  " + passos[i], fonte(11, Font.NORMAL, PRETO), Element.ALIGN_LEFT),
                    52, 248 + i * 32, 330, 18);
        }

        imagem(cb, "servicos.jpg", 399, 230, 150, 197);

        texto(cb, paragrafo("Termos e condições", TERMOS_TITULO, Element.ALIGN_CENTER), MARGEM, 566, LARGURA_UTIL, 22);
        texto(cb, paragrafo("ATENÇÃO!", fonte(10, Font.BOLD, PRETO), Element.ALIGN_CENTER), MARGEM, 589, LARGURA_UTIL, 16);

        Paragraph termos = paragrafo("Não estão incluídas obras civis, serviços de alvenaria, reforço estrutural, adequação "
                + "do padrão de entrada ou qualquer outro serviço solicitado pela distribuidora de energia. "
                + "A garantia de instalação é de 24 meses.", TEXTO, Element.ALIGN_CENTER);
        termos.setLeading(15);
        texto(cb, termos, 36, 607, LARGURA - 72, 36);

        Paragraph garantia = paragrafo("A garantia dos equipamentos é de responsabilidade do fornecedor, que são, geralmente, "
                + "15 anos para módulos e 12 a 15 anos para os inversores.", TEXTO, Element.ALIGN_CENTER);
        garantia.setLeading(15);
        texto(cb, garantia, 60, 645, LARGURA - 120, 36);

        retangulo(cb, 34, 698, 524, 48, GRAFITE);
        texto(cb, paragrafo("Atenção! Este orçamento tem validade de 07 dias.", VALIDADE, Element.ALIGN_CENTER),
                34, 706, 524, 22);
    }

    // =================================================================== blocos de tabela

    private static Paragraph tituloCentralizado(String texto, Font fonte, float antes, float depois) {
        Paragraph p = paragrafo(texto, fonte, Element.ALIGN_CENTER);
        p.setSpacingBefore(antes);
        p.setSpacingAfter(depois);
        return p;
    }

    private static PdfPTable blocoCentral(float larguraPercentual) {
        PdfPTable tabela = new PdfPTable(1);
        tabela.setWidthPercentage(larguraPercentual);
        tabela.setHorizontalAlignment(Element.ALIGN_CENTER);
        return tabela;
    }

    private static PdfPCell semBorda(PdfPTable tabelaInterna) {
        PdfPCell celula = new PdfPCell(tabelaInterna);
        celula.setBorder(Rectangle.NO_BORDER);
        celula.setPadding(0);
        return celula;
    }

    private static PdfPCell celulaSemBorda() {
        PdfPCell celula = new PdfPCell();
        celula.setBorder(Rectangle.NO_BORDER);
        celula.setPadding(0);
        return celula;
    }

    private static PdfPCell celulaVazia(Color cor, float altura) {
        PdfPCell celula = new PdfPCell(new Phrase(" "));
        celula.setBorder(Rectangle.NO_BORDER);
        celula.setBackgroundColor(cor);
        celula.setFixedHeight(altura);
        return celula;
    }

    private static PdfPCell celulaCaixaPreco() {
        PdfPCell celula = new PdfPCell();
        celula.setBackgroundColor(VERDE_CAIXA);
        celula.setBorderColor(VERDE_PRECO);
        celula.setBorderWidth(2.4f);
        celula.setPaddingLeft(12);
        celula.setPaddingRight(12);
        return celula;
    }

    private static PdfPCell celulaCabecalho(String texto) {
        PdfPCell celula = new PdfPCell(new Phrase(texto, TABELA_CABECALHO));
        celula.setBackgroundColor(VERDE_TABELA);
        celula.setBorderColor(PRETO);
        celula.setBorderWidth(0.8f);
        celula.setHorizontalAlignment(Element.ALIGN_CENTER);
        celula.setVerticalAlignment(Element.ALIGN_TOP);
        celula.setPaddingTop(9);
        celula.setMinimumHeight(44);
        return celula;
    }

    private static PdfPCell celulaItem(String texto) {
        PdfPCell celula = new PdfPCell(new Phrase(texto, TABELA_CELULA));
        celula.setBorderColor(PRETO);
        celula.setBorderWidth(0.8f);
        celula.setHorizontalAlignment(Element.ALIGN_CENTER);
        celula.setVerticalAlignment(Element.ALIGN_MIDDLE);
        celula.setMinimumHeight(32);
        celula.setPaddingTop(6);
        celula.setPaddingBottom(9);
        celula.setPaddingLeft(8);
        celula.setPaddingRight(8);
        return celula;
    }

    private static PdfPCell celulaProposta(String rotulo, String valor, Color fundo) {
        PdfPCell celula = new PdfPCell();
        celula.setBorder(Rectangle.NO_BORDER);
        celula.setBackgroundColor(fundo);
        celula.setPaddingTop(6);
        celula.setPaddingBottom(11);
        celula.setPaddingLeft(8);
        celula.setPaddingRight(8);
        celula.setMinimumHeight(46);
        celula.addElement(paragrafo(rotulo, PROPOSTA_ROTULO, Element.ALIGN_CENTER));
        Paragraph v = paragrafo(valor, PROPOSTA_VALOR, Element.ALIGN_CENTER);
        v.setLeading(17);
        celula.addElement(v);
        return celula;
    }

    // =================================================================== desenho absoluto

    private static Paragraph paragrafo(String texto, Font fonte, int alinhamento) {
        Paragraph p = new Paragraph(texto, fonte);
        p.setAlignment(alinhamento);
        return p;
    }

    /** Escreve um parágrafo numa caixa: x e topo medidos a partir do canto superior esquerdo. */
    private static void texto(PdfContentByte cb, Paragraph paragrafo, float x, float topo, float largura, float altura) {
        ColumnText coluna = new ColumnText(cb);
        coluna.setSimpleColumn(x, ALTURA - topo - altura, x + largura, ALTURA - topo);
        coluna.setUseAscender(true);
        coluna.addElement(paragrafo);
        coluna.go();
    }

    /** Desenha a imagem dentro da caixa, mantendo a proporção e centralizando. */
    private void imagem(PdfContentByte cb, String nome, float x, float topo, float largura, float altura) {
        Image figura = figura(nome);
        if (figura == null) {
            return;
        }
        figura.scaleToFit(largura, altura);
        float dx = (largura - figura.getScaledWidth()) / 2;
        float dy = (altura - figura.getScaledHeight()) / 2;
        figura.setAbsolutePosition(x + dx, ALTURA - topo - altura + dy);
        cb.addImage(figura);
    }

    private static void retangulo(PdfContentByte cb, float x, float topo, float largura, float altura, Color cor) {
        cb.saveState();
        cb.setColorFill(cor);
        cb.rectangle(x, ALTURA - topo - altura, largura, altura);
        cb.fill();
        cb.restoreState();
    }

    private static void retanguloArredondado(PdfContentByte cb, float x, float topo, float largura, float altura,
                                             float raio, Color preenchimento, Color borda, float espessura) {
        cb.saveState();
        cb.roundRectangle(x, ALTURA - topo - altura, largura, altura, raio);
        if (preenchimento != null) {
            cb.setColorFill(preenchimento);
        }
        if (borda != null) {
            cb.setColorStroke(borda);
            cb.setLineWidth(espessura);
        }
        if (preenchimento != null && borda != null) {
            cb.fillStroke();
        } else if (preenchimento != null) {
            cb.fill();
        } else {
            cb.stroke();
        }
        cb.restoreState();
    }

    private static void circuloNumerado(PdfContentByte cb, float cx, float cyTopo, float raio, String numero) {
        cb.saveState();
        cb.setColorFill(VERDE_NUMERO);
        cb.setColorStroke(PRETO);
        cb.setLineWidth(1.6f);
        cb.circle(cx, ALTURA - cyTopo, raio);
        cb.fillStroke();
        cb.restoreState();
        ColumnText.showTextAligned(cb, Element.ALIGN_CENTER, new Phrase(numero, NUMERO_CIRCULO),
                cx, ALTURA - cyTopo - 4.5f, 0);
    }

    private static void novaPagina(Document documento, PdfWriter writer) {
        writer.setPageEmpty(false);
        documento.newPage();
    }

    // =================================================================== regras de exibição

    private static boolean temOferta(OrcamentoDetalheResponse o) {
        return o.valorSemDesconto() != null && o.valorSemDesconto().compareTo(o.valorTotal()) > 0;
    }

    private static String nomeOferta(OrcamentoDetalheResponse o) {
        String nome = o.nomeOferta();
        return nome == null || nome.isBlank() ? OFERTA_PADRAO : nome.trim().toUpperCase(Locale.ROOT);
    }

    /** Frase abaixo de "ENERGIA SOLAR COM CONDIÇÃO ESPECIAL!". */
    private static String fraseDaOferta(String nome) {
        return switch (nome) {
            case OFERTA_PADRAO -> "Aproveite esta oferta especial";
            case "PROMOÇÃO" -> "Aproveite esta promoção";
            default -> "Aproveite a oferta de " + capitalizar(nome);
        };
    }

    /** "BLACK FRIDAY" → "Black Friday" */
    private static String capitalizar(String texto) {
        StringBuilder sb = new StringBuilder();
        boolean inicio = true;
        for (char c : texto.toLowerCase(Locale.ROOT).toCharArray()) {
            sb.append(inicio ? Character.toUpperCase(c) : c);
            inicio = Character.isWhitespace(c);
        }
        return sb.toString();
    }

    // =================================================================== moldura

    /** Cabeçalho (capa na página 1), rodapé e identificação do orçamento em todas as páginas. */
    private final class MolduraPagina extends PdfPageEventHelper {

        private final String codigo;
        /** Mesma instância em todas as páginas: o PDF guarda cada imagem uma vez só. */
        private final Map<String, Image> reutilizadas = new HashMap<>();

        MolduraPagina(String codigo) {
            this.codigo = codigo;
        }

        @Override
        public void onEndPage(PdfWriter writer, Document document) {
            PdfContentByte fundo = writer.getDirectContentUnder();
            boolean capa = writer.getPageNumber() == 1;
            if (capa) {
                faixa(fundo, "capa.jpg", ALTURA - alturaCapa, alturaCapa, VERDE_TABELA);
            } else {
                faixa(fundo, "cabecalho.jpg", ALTURA - alturaCabecalho, alturaCabecalho, VERDE_RODAPE);
            }
            faixa(fundo, "rodape.jpg", 0, alturaRodape, VERDE_RODAPE);

            ColumnText.showTextAligned(writer.getDirectContent(), Element.ALIGN_LEFT,
                    new Phrase(codigo + "  ·  Página " + writer.getPageNumber(), RODAPE),
                    MARGEM - 14, alturaRodape / 2 - 3, 0);
        }

        /** Imagem esticada na largura da página; se faltar a imagem, pinta uma faixa de cor. */
        private void faixa(PdfContentByte cb, String nome, float y, float altura, Color corReserva) {
            Image figura = reutilizadas.computeIfAbsent(nome, PdfOrcamentoService.this::figura);
            if (figura != null) {
                figura.scaleAbsolute(LARGURA, altura);
                figura.setAbsolutePosition(0, y);
                cb.addImage(figura);
                return;
            }
            cb.saveState();
            cb.setColorFill(corReserva);
            cb.rectangle(0, y, LARGURA, altura);
            cb.fill();
            cb.restoreState();
        }
    }

    // =================================================================== recursos

    private Image figura(String nome) {
        byte[] bytes = imagens.get(nome);
        if (bytes == null) {
            return null;
        }
        try {
            return Image.getInstance(bytes);
        } catch (DocumentException | IOException e) {
            log.warn("Não foi possível ler a imagem {} do PDF: {}", nome, e.getMessage());
            return null;
        }
    }

    private float alturaNaLarguraDaPagina(String nome, float padrao) {
        Image figura = figura(nome);
        return figura == null ? padrao : LARGURA * figura.getHeight() / figura.getWidth();
    }

    private static byte[] carregar(String caminho) {
        try (InputStream entrada = new ClassPathResource(caminho).getInputStream()) {
            return entrada.readAllBytes();
        } catch (IOException e) {
            log.warn("Imagem do PDF não encontrada ({}). O PDF será gerado sem ela.", caminho);
            return null;
        }
    }
}
