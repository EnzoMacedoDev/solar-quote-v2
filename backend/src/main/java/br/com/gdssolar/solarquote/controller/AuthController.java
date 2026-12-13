package br.com.gdssolar.solarquote.controller;

import br.com.gdssolar.solarquote.dto.auth.LoginRequest;
import br.com.gdssolar.solarquote.dto.auth.LoginResponse;
import br.com.gdssolar.solarquote.dto.auth.UsuarioResponse;
import br.com.gdssolar.solarquote.dto.usuario.AlterarMinhaSenhaRequest;
import br.com.gdssolar.solarquote.security.UsuarioAutenticado;
import br.com.gdssolar.solarquote.service.AuthService;
import br.com.gdssolar.solarquote.service.UsuarioService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final UsuarioService usuarioService;

    public AuthController(AuthService authService, UsuarioService usuarioService) {
        this.authService = authService;
        this.usuarioService = usuarioService;
    }

    /** Recebe e-mail e senha e devolve o token de acesso. */
    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest requisicao) {
        return authService.login(requisicao);
    }

    /** Dados do usuário logado (o frontend usa para validar a sessão salva). */
    @GetMapping("/me")
    public UsuarioResponse usuarioAtual(@AuthenticationPrincipal UsuarioAutenticado usuario) {
        return UsuarioResponse.de(usuario);
    }

    /** O usuário logado troca a própria senha. Devolve um novo token (as outras sessões são encerradas). */
    @PatchMapping("/senha")
    public LoginResponse alterarMinhaSenha(@Valid @RequestBody AlterarMinhaSenhaRequest dados,
                                           @AuthenticationPrincipal UsuarioAutenticado usuario) {
        return usuarioService.alterarMinhaSenha(usuario, dados);
    }
}
