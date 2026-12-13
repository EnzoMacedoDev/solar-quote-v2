package br.com.gdssolar.solarquote.controller;

import br.com.gdssolar.solarquote.dto.usuario.NovaSenhaRequest;
import br.com.gdssolar.solarquote.dto.usuario.SituacaoUsuarioRequest;
import br.com.gdssolar.solarquote.dto.usuario.UsuarioAdminResponse;
import br.com.gdssolar.solarquote.dto.usuario.UsuarioAtualizarRequest;
import br.com.gdssolar.solarquote.dto.usuario.UsuarioCriarRequest;
import br.com.gdssolar.solarquote.security.UsuarioAutenticado;
import br.com.gdssolar.solarquote.service.UsuarioService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Gestão de usuários. Acesso restrito a administradores (ver SecurityConfig). */
@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @GetMapping
    public List<UsuarioAdminResponse> listar() {
        return usuarioService.listar();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UsuarioAdminResponse criar(@Valid @RequestBody UsuarioCriarRequest dados) {
        return usuarioService.criar(dados);
    }

    @PutMapping("/{id}")
    public UsuarioAdminResponse atualizar(@PathVariable Long id, @Valid @RequestBody UsuarioAtualizarRequest dados,
                                          @AuthenticationPrincipal UsuarioAutenticado quemAltera) {
        return usuarioService.atualizar(id, dados, quemAltera);
    }

    /** Corpo: { "ativo": true|false } */
    @PatchMapping("/{id}/situacao")
    public UsuarioAdminResponse alterarSituacao(@PathVariable Long id, @Valid @RequestBody SituacaoUsuarioRequest dados,
                                                @AuthenticationPrincipal UsuarioAutenticado quemAltera) {
        return usuarioService.alterarSituacao(id, dados.ativo(), quemAltera);
    }

    /** Corpo: { "novaSenha": "..." } */
    @PatchMapping("/{id}/senha")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void redefinirSenha(@PathVariable Long id, @Valid @RequestBody NovaSenhaRequest dados) {
        usuarioService.redefinirSenha(id, dados.novaSenha());
    }
}
