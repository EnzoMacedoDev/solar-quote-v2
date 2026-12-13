package br.com.gdssolar.solarquote.security;

import br.com.gdssolar.solarquote.entity.Usuario;
import br.com.gdssolar.solarquote.repository.UsuarioRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

/**
 * Lê o token do cabeçalho "Authorization: Bearer ..." e marca a requisição como autenticada se:
 * o token for válido, o usuário estiver ativo e a senha não tiver sido trocada depois da emissão.
 * Administradores recebem o papel ROLE_ADMIN. O token nunca é escrito no log.
 */
public class JwtAuthFilter extends OncePerRequestFilter {

    private static final String PREFIXO = "Bearer ";

    private final JwtService jwtService;
    private final UsuarioRepository usuarioRepository;

    public JwtAuthFilter(JwtService jwtService, UsuarioRepository usuarioRepository) {
        this.jwtService = jwtService;
        this.usuarioRepository = usuarioRepository;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        String cabecalho = request.getHeader(HttpHeaders.AUTHORIZATION);

        if (cabecalho != null && cabecalho.startsWith(PREFIXO)) {
            String token = cabecalho.substring(PREFIXO.length());

            jwtService.validar(token).ifPresent(dados -> usuarioRepository.findById(dados.usuarioId())
                    .filter(Usuario::isAtivo)
                    .filter(usuario -> emitidoDepoisDaUltimaTrocaDeSenha(dados.emitidoEm(), usuario))
                    .ifPresent(this::autenticar));
        }

        filterChain.doFilter(request, response);
    }

    private static boolean emitidoDepoisDaUltimaTrocaDeSenha(Instant emitidoEm, Usuario usuario) {
        Instant troca = usuario.getSenhaAlteradaEm();
        return troca == null || !emitidoEm.isBefore(troca.truncatedTo(ChronoUnit.SECONDS));
    }

    private void autenticar(Usuario usuario) {
        var papeis = usuario.isAdministrador()
                ? List.of(new SimpleGrantedAuthority("ROLE_ADMIN"))
                : List.<SimpleGrantedAuthority>of();
        var autenticacao = UsernamePasswordAuthenticationToken.authenticated(
                UsuarioAutenticado.de(usuario), null, papeis);

        SecurityContext contexto = SecurityContextHolder.createEmptyContext();
        contexto.setAuthentication(autenticacao);
        SecurityContextHolder.setContext(contexto);
    }
}
