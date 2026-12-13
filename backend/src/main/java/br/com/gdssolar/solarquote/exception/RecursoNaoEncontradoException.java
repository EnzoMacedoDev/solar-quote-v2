package br.com.gdssolar.solarquote.exception;

/** Lançada quando um registro buscado pelo ID não existe (resulta em HTTP 404). */
public class RecursoNaoEncontradoException extends RuntimeException {

    public RecursoNaoEncontradoException(String mensagem) {
        super(mensagem);
    }
}
