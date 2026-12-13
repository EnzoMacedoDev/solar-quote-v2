package br.com.gdssolar.solarquote.pdf;

import org.openpdf.text.Font;

import java.awt.Color;

/** Cores e fontes do PDF, seguindo a identidade visual da GDS Solar (modelo de orçamento). */
final class EstiloPdf {

    private EstiloPdf() {
    }

    static final Color VERDE_ESCURO = new Color(0x0E, 0x5A, 0x3A);
    static final Color VERDE_TABELA = new Color(0x00, 0xA6, 0x51);
    static final Color VERDE_LIMAO = new Color(0x3F, 0xE0, 0x1C);
    static final Color VERDE_CLARO = new Color(0xEC, 0xF8, 0xE8);
    static final Color VERDE_TEXTO = new Color(0x3B, 0x7D, 0x2A);
    static final Color CINZA_TEXTO = new Color(0x4B, 0x55, 0x63);
    static final Color CINZA_BORDA = new Color(0xC9, 0xCF, 0xD6);
    static final Color PRETO = new Color(0x11, 0x18, 0x27);
    static final Color BRANCO = Color.WHITE;

    static final Font TITULO = new Font(Font.HELVETICA, 17, Font.BOLD, VERDE_ESCURO);
    static final Font CODIGO = new Font(Font.HELVETICA, 10, Font.NORMAL, CINZA_TEXTO);
    static final Font ROTULO = new Font(Font.HELVETICA, 9, Font.NORMAL, CINZA_TEXTO);
    static final Font ROTULO_FORTE = new Font(Font.HELVETICA, 10, Font.BOLD, VERDE_ESCURO);
    static final Font VALOR = new Font(Font.HELVETICA, 10.5f, Font.NORMAL, PRETO);
    static final Font DESTAQUE_ROTULO = new Font(Font.HELVETICA, 9.5f, Font.NORMAL, VERDE_TEXTO);
    static final Font DESTAQUE_VALOR = new Font(Font.HELVETICA, 20, Font.BOLD, VERDE_ESCURO);
    static final Font SECAO = new Font(Font.HELVETICA, 17, Font.NORMAL, PRETO);
    static final Font SECAO_SUBTITULO = new Font(Font.HELVETICA, 10, Font.NORMAL, VERDE_TEXTO);
    static final Font TABELA_CABECALHO = new Font(Font.HELVETICA, 11, Font.BOLD, BRANCO);
    static final Font TABELA_CELULA = new Font(Font.HELVETICA, 10.5f, Font.BOLD, PRETO);
    static final Font AVISO = new Font(Font.HELVETICA, 8.5f, Font.NORMAL, CINZA_TEXTO);
    static final Font PAGAMENTO = new Font(Font.HELVETICA, 14, Font.BOLD, PRETO);
    static final Font RODAPE = new Font(Font.HELVETICA, 7.5f, Font.NORMAL, BRANCO);
}
