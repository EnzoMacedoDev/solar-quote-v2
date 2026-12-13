package br.com.gdssolar.solarquote.dto.cliente;

import br.com.gdssolar.solarquote.entity.Cliente;

public record ClienteResponse(Long id, String nome) {

    public static ClienteResponse de(Cliente cliente) {
        return new ClienteResponse(cliente.getId(), cliente.getNome());
    }
}
