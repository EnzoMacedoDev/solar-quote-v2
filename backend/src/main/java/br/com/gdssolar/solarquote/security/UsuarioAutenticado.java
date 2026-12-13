package br.com.gdssolar.solarquote.security;

import br.com.gdssolar.solarquote.entity.Usuario;

/**
 * Usuário da requisição atual. Nos controllers, receba com
 * {@code @AuthenticationPrincipal UsuarioAutenticado usuario}.
 */
public record UsuarioAutenticado(Long id, String nome, String email, boolean administrador) {

    public static UsuarioAutenticado de(Usuario usuario) {
        return new UsuarioAutenticado(usuario.getId(), usuario.getNome(), usuario.getEmail(), usuario.isAdministrador());
    }
}
