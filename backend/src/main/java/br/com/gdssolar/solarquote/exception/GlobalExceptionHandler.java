package br.com.gdssolar.solarquote.exception;

import br.com.gdssolar.solarquote.dto.erro.ApiErroResponse;
import br.com.gdssolar.solarquote.dto.erro.ApiErroResponse.CampoInvalido;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import java.util.List;

/**
 * Converte qualquer exceção da API em uma resposta no formato {@link ApiErroResponse}.
 * Erros inesperados são registrados no log e nunca expõem detalhes internos ao cliente.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiErroResponse> validacao(MethodArgumentNotValidException e) {
        List<CampoInvalido> campos = e.getBindingResult().getFieldErrors().stream()
                .map(erro -> new CampoInvalido(erro.getField(), erro.getDefaultMessage()))
                .toList();
        return responder(HttpStatus.BAD_REQUEST, "Existem campos inválidos. Verifique os dados informados.", campos);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ApiErroResponse> corpoInvalido(HttpMessageNotReadableException e) {
        return responder(HttpStatus.BAD_REQUEST, "O corpo da requisição está mal formatado.");
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ApiErroResponse> parametroInvalido(MethodArgumentTypeMismatchException e) {
        return responder(HttpStatus.BAD_REQUEST, "Valor inválido para o parâmetro '" + e.getName() + "'.");
    }

    @ExceptionHandler(RecursoNaoEncontradoException.class)
    public ResponseEntity<ApiErroResponse> naoEncontrado(RecursoNaoEncontradoException e) {
        return responder(HttpStatus.NOT_FOUND, e.getMessage());
    }

    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<ApiErroResponse> rotaInexistente(NoResourceFoundException e) {
        return responder(HttpStatus.NOT_FOUND, "Endereço não encontrado.");
    }

    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<ApiErroResponse> metodoNaoSuportado(HttpRequestMethodNotSupportedException e) {
        return responder(HttpStatus.METHOD_NOT_ALLOWED, "Método HTTP não suportado neste endereço.");
    }

    @ExceptionHandler(CredenciaisInvalidasException.class)
    public ResponseEntity<ApiErroResponse> credenciaisInvalidas(CredenciaisInvalidasException e) {
        return responder(HttpStatus.UNAUTHORIZED, e.getMessage());
    }

    @ExceptionHandler(RegraNegocioException.class)
    public ResponseEntity<ApiErroResponse> regraNegocio(RegraNegocioException e) {
        return responder(HttpStatus.valueOf(422), e.getMessage());
    }

    /** Violação de regra do banco (ex.: nome duplicado criado ao mesmo tempo por duas pessoas). */
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ApiErroResponse> integridade(DataIntegrityViolationException e) {
        log.warn("Violação de integridade no banco: {}", e.getMostSpecificCause().getMessage());
        return responder(HttpStatus.CONFLICT,
                "Não foi possível salvar: os dados conflitam com um registro existente.");
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiErroResponse> inesperado(Exception e) {
        log.error("Erro inesperado na API", e);
        return responder(HttpStatus.INTERNAL_SERVER_ERROR, "Ocorreu um erro inesperado. Tente novamente.");
    }

    private ResponseEntity<ApiErroResponse> responder(HttpStatus status, String mensagem) {
        return responder(status, mensagem, List.of());
    }

    private ResponseEntity<ApiErroResponse> responder(HttpStatus status, String mensagem, List<CampoInvalido> campos) {
        return ResponseEntity.status(status)
                .body(ApiErroResponse.of(status.value(), status.getReasonPhrase(), mensagem, campos));
    }
}
