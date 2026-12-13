package br.com.gdssolar.solarquote.config;

import br.com.gdssolar.solarquote.entity.Usuario;
import br.com.gdssolar.solarquote.repository.UsuarioRepository;
import br.com.gdssolar.solarquote.security.AdminProperties;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Cria o primeiro usuário ao iniciar, usando ADMIN_NOME, ADMIN_EMAIL e ADMIN_SENHA.
 * Só age quando o banco ainda não tem nenhum usuário; depois disso, não faz nada.
 */
@Component
public class UsuarioInicialConfig implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(UsuarioInicialConfig.class);
    private static final int TAMANHO_MINIMO_SENHA = 8;

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final AdminProperties admin;

    public UsuarioInicialConfig(UsuarioRepository usuarioRepository,
                                PasswordEncoder passwordEncoder,
                                AdminProperties admin) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.admin = admin;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (usuarioRepository.count() > 0) {
            return;
        }

        if (vazio(admin.email()) || vazio(admin.senha())) {
            log.warn("Nenhum usuário cadastrado. Defina ADMIN_EMAIL e ADMIN_SENHA no .env e reinicie o backend.");
            return;
        }

        if (admin.senha().length() < TAMANHO_MINIMO_SENHA) {
            log.warn("ADMIN_SENHA precisa ter pelo menos {} caracteres. Primeiro usuário não foi criado.",
                    TAMANHO_MINIMO_SENHA);
            return;
        }

        Usuario usuario = new Usuario();
        usuario.setNome(vazio(admin.nome()) ? "Administrador" : admin.nome().trim());
        usuario.setEmail(admin.email().trim().toLowerCase());
        usuario.setSenhaHash(passwordEncoder.encode(admin.senha()));
        usuario.setAdministrador(true);
        usuarioRepository.save(usuario);

        log.info("Primeiro usuário (administrador) criado: {}", usuario.getEmail());
    }

    private static boolean vazio(String valor) {
        return valor == null || valor.isBlank();
    }
}
