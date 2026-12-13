package br.com.gdssolar.solarquote.dto.usuario;

import br.com.gdssolar.solarquote.entity.Usuario;

import java.time.Instant;

/** Usuário na tela de administração (nunca inclui a senha). */
public record UsuarioAdminResponse(
        Long id,
        String nome,
        String email,
        boolean administrador,
        boolean ativo,
        Instant criadoEm
) {
    public static UsuarioAdminResponse de(Usuario u) {
        return new UsuarioAdminResponse(u.getId(), u.getNome(), u.getEmail(), u.isAdministrador(), u.isAtivo(), u.getCriadoEm());
    }
}
