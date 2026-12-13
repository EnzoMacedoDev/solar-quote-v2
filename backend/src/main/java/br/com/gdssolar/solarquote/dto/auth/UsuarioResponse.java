package br.com.gdssolar.solarquote.dto.auth;

import br.com.gdssolar.solarquote.entity.Usuario;
import br.com.gdssolar.solarquote.security.UsuarioAutenticado;

/** Dados públicos do usuário (nunca inclui a senha). */
public record UsuarioResponse(Long id, String nome, String email, boolean administrador) {

    public static UsuarioResponse de(Usuario usuario) {
        return new UsuarioResponse(usuario.getId(), usuario.getNome(), usuario.getEmail(), usuario.isAdministrador());
    }

    public static UsuarioResponse de(UsuarioAutenticado usuario) {
        return new UsuarioResponse(usuario.id(), usuario.nome(), usuario.email(), usuario.administrador());
    }
}
