package br.com.gdssolar.solarquote.service;

import br.com.gdssolar.solarquote.dto.auth.LoginResponse;
import br.com.gdssolar.solarquote.dto.auth.UsuarioResponse;
import br.com.gdssolar.solarquote.dto.usuario.AlterarMinhaSenhaRequest;
import br.com.gdssolar.solarquote.dto.usuario.UsuarioAdminResponse;
import br.com.gdssolar.solarquote.dto.usuario.UsuarioAtualizarRequest;
import br.com.gdssolar.solarquote.dto.usuario.UsuarioCriarRequest;
import br.com.gdssolar.solarquote.entity.Usuario;
import br.com.gdssolar.solarquote.exception.RecursoNaoEncontradoException;
import br.com.gdssolar.solarquote.exception.RegraNegocioException;
import br.com.gdssolar.solarquote.repository.UsuarioRepository;
import br.com.gdssolar.solarquote.security.JwtService;
import br.com.gdssolar.solarquote.security.JwtService.TokenGerado;
import br.com.gdssolar.solarquote.security.UsuarioAutenticado;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

/**
 * Gestão de usuários (somente administradores, exceto "alterar minha senha").
 * Regras de proteção: ninguém desativa a si mesmo nem tira o próprio perfil de administrador,
 * e o sistema sempre mantém pelo menos um administrador ativo.
 */
@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public UsuarioService(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional(readOnly = true)
    public List<UsuarioAdminResponse> listar() {
        return usuarioRepository.findAllByOrderByNomeAsc().stream().map(UsuarioAdminResponse::de).toList();
    }

    @Transactional
    public UsuarioAdminResponse criar(UsuarioCriarRequest dados) {
        String email = normalizarEmail(dados.email());
        if (usuarioRepository.existsByEmailIgnoreCase(email)) {
            throw new RegraNegocioException("Já existe um usuário com o e-mail " + email + ".");
        }

        Usuario usuario = new Usuario();
        usuario.setNome(dados.nome().trim());
        usuario.setEmail(email);
        usuario.setSenhaHash(passwordEncoder.encode(dados.senha()));
        usuario.setAdministrador(dados.administrador());
        return UsuarioAdminResponse.de(usuarioRepository.save(usuario));
    }

    @Transactional
    public UsuarioAdminResponse atualizar(Long id, UsuarioAtualizarRequest dados, UsuarioAutenticado quemAltera) {
        Usuario usuario = encontrar(id);
        String email = normalizarEmail(dados.email());

        if (usuarioRepository.existsByEmailIgnoreCaseAndIdNot(email, id)) {
            throw new RegraNegocioException("Já existe outro usuário com o e-mail " + email + ".");
        }
        if (usuario.isAdministrador() && !dados.administrador()) {
            if (usuario.getId().equals(quemAltera.id())) {
                throw new RegraNegocioException("Você não pode remover o seu próprio perfil de administrador.");
            }
            garantirOutroAdministradorAtivo(usuario);
        }

        usuario.setNome(dados.nome().trim());
        usuario.setEmail(email);
        usuario.setAdministrador(dados.administrador());
        return UsuarioAdminResponse.de(usuario);
    }

    /** Desativar encerra o acesso na hora: as próximas requisições desse usuário são recusadas. */
    @Transactional
    public UsuarioAdminResponse alterarSituacao(Long id, boolean ativo, UsuarioAutenticado quemAltera) {
        Usuario usuario = encontrar(id);
        if (!ativo) {
            if (usuario.getId().equals(quemAltera.id())) {
                throw new RegraNegocioException("Você não pode desativar o seu próprio usuário.");
            }
            if (usuario.isAdministrador()) {
                garantirOutroAdministradorAtivo(usuario);
            }
        }
        usuario.setAtivo(ativo);
        return UsuarioAdminResponse.de(usuario);
    }

    /** Administrador define uma nova senha; as sessões abertas desse usuário são encerradas. */
    @Transactional
    public void redefinirSenha(Long id, String novaSenha) {
        encontrar(id).definirNovaSenha(passwordEncoder.encode(novaSenha));
    }

    /**
     * O próprio usuário troca a senha. As outras sessões dele são encerradas e
     * um novo token é devolvido para a sessão atual continuar.
     */
    @Transactional
    public LoginResponse alterarMinhaSenha(UsuarioAutenticado autenticado, AlterarMinhaSenhaRequest dados) {
        Usuario usuario = encontrar(autenticado.id());
        if (!passwordEncoder.matches(dados.senhaAtual(), usuario.getSenhaHash())) {
            throw new RegraNegocioException("A senha atual está incorreta.");
        }
        if (passwordEncoder.matches(dados.novaSenha(), usuario.getSenhaHash())) {
            throw new RegraNegocioException("A nova senha deve ser diferente da atual.");
        }

        usuario.definirNovaSenha(passwordEncoder.encode(dados.novaSenha()));
        usuarioRepository.flush();

        TokenGerado token = jwtService.gerarToken(usuario);
        return new LoginResponse(token.token(), token.expiraEm(), UsuarioResponse.de(usuario));
    }

    private void garantirOutroAdministradorAtivo(Usuario alvo) {
        long administradoresAtivos = usuarioRepository.countByAdministradorTrueAndAtivoTrue();
        long restantes = alvo.isAtivo() ? administradoresAtivos - 1 : administradoresAtivos;
        if (restantes < 1) {
            throw new RegraNegocioException("O sistema precisa ter pelo menos um administrador ativo.");
        }
    }

    private Usuario encontrar(Long id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Usuário não encontrado."));
    }

    private static String normalizarEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
