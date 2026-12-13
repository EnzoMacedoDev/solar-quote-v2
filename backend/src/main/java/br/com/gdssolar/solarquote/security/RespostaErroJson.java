package br.com.gdssolar.solarquote.security;

import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.time.Instant;

/**
 * Escreve erros de segurança (401/403) no mesmo formato do ApiErroResponse.
 * Necessário porque esses erros acontecem antes de chegar aos controllers.
 */
final class RespostaErroJson {

    private RespostaErroJson() {
    }

    static void escrever(HttpServletResponse resposta, int status, String erro, String mensagem) throws IOException {
        resposta.setStatus(status);
        resposta.setContentType("application/json");
        resposta.setCharacterEncoding("UTF-8");
        resposta.getWriter().write("""
                {"status":%d,"erro":"%s","mensagem":"%s","campos":[],"timestamp":"%s"}"""
                .formatted(status, erro, mensagem, Instant.now()));
    }
}
