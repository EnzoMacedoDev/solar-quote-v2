package br.com.gdssolar.solarquote.exception;

/** E-mail ou senha incorretos, ou usuário inativo (resulta em HTTP 401). */
public class CredenciaisInvalidasException extends RuntimeException {

    public CredenciaisInvalidasException() {
        super("E-mail ou senha inválidos.");
    }
}
