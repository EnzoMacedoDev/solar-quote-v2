package br.com.gdssolar.solarquote.dto.erro;

import java.time.Instant;
import java.util.List;

/**
 * Formato padrão de todas as respostas de erro da API.
 * O frontend sempre lê "mensagem" para exibir ao usuário
 * e "campos" para marcar os campos inválidos do formulário.
 */
public record ApiErroResponse(
        int status,
        String erro,
        String mensagem,
        List<CampoInvalido> campos,
        Instant timestamp
) {
    public record CampoInvalido(String campo, String mensagem) {
    }

    public static ApiErroResponse of(int status, String erro, String mensagem) {
        return new ApiErroResponse(status, erro, mensagem, List.of(), Instant.now());
    }

    public static ApiErroResponse of(int status, String erro, String mensagem, List<CampoInvalido> campos) {
        return new ApiErroResponse(status, erro, mensagem, campos, Instant.now());
    }
}
