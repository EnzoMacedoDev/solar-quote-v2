package br.com.gdssolar.solarquote.pdf;

import org.openpdf.text.Font;

import java.awt.Color;

/** Cores e fontes do PDF, seguindo o modelo de orçamento da GDS Solar. */
final class EstiloPdf {

    private EstiloPdf() {
    }

    // ---------------------------------------------------------------- cores

    /** Títulos das páginas internas ("EQUIPAMENTOS", "Sobre nós"...). */
    static final Color VERDE_OLIVA = new Color(0x4F, 0x7F, 0x2F);
    /** Cabeçalho da tabela de equipamentos. */
    static final Color VERDE_TABELA = new Color(0x00, 0xAF, 0x50);
    /** Faixa da oferta e células escuras da proposta. */
    static final Color VERDE_FLORESTA = new Color(0x06, 0x4A, 0x2E);
    /** Valor "Por apenas" e células claras da proposta. */
    static final Color VERDE_PRECO = new Color(0x00, 0xA6, 0x51);
    static final Color VERDE_CAIXA = new Color(0xE8, 0xF4, 0xEA);
    /** Caixa "Economia de até 90%" da capa. */
    static final Color VERDE_ECONOMIA = new Color(0x3E, 0x7B, 0x1D);
    /** Caixa "Atenção" da página "Incluso na Proposta". */
    static final Color VERDE_SALVIA = new Color(0x8A, 0xB3, 0x96);
    /** Círculos numerados da página de componentes. */
    static final Color VERDE_NUMERO = new Color(0x0B, 0x7D, 0x4F);
    static final Color VERDE_LIMA = new Color(0x8B, 0xC3, 0x4A);
    static final Color VERDE_RODAPE = new Color(0x0E, 0x5A, 0x3A);

    static final Color AZUL_PARCELAMENTO = new Color(0x1F, 0x4E, 0x79);
    static final Color AZUL_PETROLEO = new Color(0x1C, 0x3D, 0x4F);
    static final Color CINZA_TITULO = new Color(0x33, 0x33, 0x33);
    static final Color CINZA_TEXTO = new Color(0x55, 0x55, 0x55);
    static final Color CINZA_RISCADO = new Color(0x66, 0x6B, 0x66);
    static final Color GRAFITE = new Color(0x26, 0x26, 0x26);
    static final Color PRETO = new Color(0x11, 0x11, 0x11);
    static final Color BRANCO = Color.WHITE;

    // ---------------------------------------------------------------- fontes

    static Font fonte(float tamanho, int estilo, Color cor) {
        return new Font(Font.HELVETICA, tamanho, estilo, cor);
    }

    // Capa
    static final Font CAPA_TITULO = fonte(34, Font.BOLD, CINZA_TITULO);
    static final Font CAPA_CODIGO = fonte(10, Font.NORMAL, CINZA_TEXTO);
    static final Font CAPA_MEDIDA = fonte(20, Font.NORMAL, CINZA_TITULO);
    static final Font CAPA_MEDIDA_UNIDADE = fonte(20, Font.BOLD, CINZA_TITULO);
    static final Font CAPA_ECONOMIA = fonte(12.5f, Font.NORMAL, BRANCO);
    static final Font CAPA_ECONOMIA_FORTE = fonte(12.5f, Font.BOLD, BRANCO);
    static final Font CAPA_DADO = fonte(14.5f, Font.BOLD, AZUL_PETROLEO);
    static final Font CAPA_ATENDIMENTO = fonte(12.5f, Font.BOLD, AZUL_PETROLEO);

    // Páginas internas
    static final Font TITULO_PAGINA = fonte(21, Font.BOLD, VERDE_OLIVA);
    static final Font SUBTITULO_PAGINA = fonte(13, Font.NORMAL, VERDE_OLIVA);
    static final Font SUBTITULO_PAGINA_FORTE = fonte(11.5f, Font.BOLD, VERDE_OLIVA);
    static final Font TEXTO = fonte(10.5f, Font.NORMAL, PRETO);
    static final Font TEXTO_FORTE = fonte(10.5f, Font.BOLD, PRETO);
    static final Font TEXTO_CINZA = fonte(10.5f, Font.NORMAL, CINZA_TEXTO);
    static final Font TEXTO_CINZA_FORTE = fonte(12, Font.BOLD, CINZA_TEXTO);

    // Equipamentos
    static final Font TABELA_CABECALHO = fonte(12, Font.NORMAL, PRETO);
    static final Font TABELA_CELULA = fonte(10.5f, Font.BOLD, PRETO);

    // Oferta e preço
    static final Font OFERTA_TITULO = fonte(32, Font.BOLD, BRANCO);
    static final Font OFERTA_SUBTITULO = fonte(11.5f, Font.BOLD, VERDE_LIMA);
    static final Font OFERTA_CHAMADA = fonte(16, Font.BOLD, VERDE_FLORESTA);
    static final Font OFERTA_APOIO = fonte(10, Font.NORMAL, CINZA_TEXTO);
    static final Font PRECO_DE = fonte(20, Font.BOLD, CINZA_RISCADO);
    static final Font PRECO_ROTULO = fonte(14, Font.BOLD, VERDE_FLORESTA);
    static final Font PRECO_VALOR = fonte(34, Font.BOLD, VERDE_PRECO);
    static final Font PRECO_ECONOMIA = fonte(13, Font.BOLD, VERDE_FLORESTA);
    static final Font PRECO_PAGAMENTO = fonte(11, Font.NORMAL, CINZA_TITULO);
    static final Font PRECO_PAGAMENTO_FORTE = fonte(11, Font.BOLD, CINZA_TITULO);

    // Proposta
    static final Font PROPOSTA_TITULO = fonte(14, Font.BOLD, VERDE_FLORESTA);
    static final Font PROPOSTA_ROTULO = fonte(8.5f, Font.BOLD, new Color(0xE6, 0xF2, 0xEA));
    static final Font PROPOSTA_VALOR = fonte(14, Font.BOLD, BRANCO);
    static final Font MARCA = fonte(20, Font.BOLD, VERDE_FLORESTA);
    static final Font PARCELAMENTO = fonte(17, Font.BOLDITALIC, AZUL_PARCELAMENTO);

    // Componentes, incluso, serviços
    static final Font NUMERO_CIRCULO = fonte(13, Font.BOLD, PRETO);
    static final Font INCLUSO_TITULO = fonte(11.5f, Font.BOLD, PRETO);
    static final Font INCLUSO_TEXTO = fonte(11.5f, Font.NORMAL, PRETO);
    static final Font TERMOS_TITULO = fonte(16, Font.BOLD, VERDE_PRECO);
    static final Font VALIDADE = fonte(15, Font.BOLD, VERDE_LIMA);

    static final Font RODAPE = fonte(7.5f, Font.NORMAL, BRANCO);
}
