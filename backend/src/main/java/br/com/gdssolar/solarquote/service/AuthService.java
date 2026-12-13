package br.com.gdssolar.solarquote.service;

import br.com.gdssolar.solarquote.dto.auth.LoginRequest;
import br.com.gdssolar.solarquote.dto.auth.LoginResponse;
import br.com.gdssolar.solarquote.dto.auth.UsuarioResponse;
import br.com.gdssolar.solarquote.entity.Usuario;
import br.com.gdssolar.solarquote.exception.CredenciaisInvalidasException;
import br.com.gdssolar.solarquote.repository.UsuarioRepository;
import br.com.gdssolar.solarquote.security.JwtService;
import br.com.gdssolar.solarquote.security.JwtService.TokenGerado;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    /**
     * Hash usado quando o e-mail não existe, para a resposta demorar o mesmo
     * tempo nos dois casos e não revelar quais e-mails estão cadastrados.
     */
    private final String hashFicticio;

    public AuthService(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.hashFicticio = passwordEncoder.encode("senha-ficticia-para-tempo-constante");
    }

    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest requisicao) {
        Optional<Usuario> encontrado = usuarioRepository.findByEmailIgnoreCase(requisicao.email().trim());

        String hash = encontrado.map(Usuario::getSenhaHash).orElse(hashFicticio);
        boolean senhaCorreta = passwordEncoder.matches(requisicao.senha(), hash);

        Usuario usuario = encontrado
                .filter(u -> senhaCorreta && u.isAtivo())
                .orElseThrow(CredenciaisInvalidasException::new);

        TokenGerado token = jwtService.gerarToken(usuario);
        return new LoginResponse(token.token(), token.expiraEm(), UsuarioResponse.de(usuario));
    }
}
