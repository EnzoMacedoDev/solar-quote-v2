package br.com.gdssolar.solarquote.exception;

/**
 * Lançada quando uma operação viola uma regra de negócio
 * (ex.: excluir painel já usado em orçamentos). Resulta em HTTP 422.
 */
public class RegraNegocioException extends RuntimeException {

    public RegraNegocioException(String mensagem) {
        super(mensagem);
    }
}
