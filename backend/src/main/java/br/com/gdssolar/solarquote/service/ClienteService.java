package br.com.gdssolar.solarquote.service;

import br.com.gdssolar.solarquote.dto.cliente.ClienteResponse;
import br.com.gdssolar.solarquote.entity.Cliente;
import br.com.gdssolar.solarquote.entity.Usuario;
import br.com.gdssolar.solarquote.repository.ClienteRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ClienteService {

    private final ClienteRepository clienteRepository;

    public ClienteService(ClienteRepository clienteRepository) {
        this.clienteRepository = clienteRepository;
    }

    /** Sugestões para o campo "Nome do cliente" (até 10), só entre os clientes do usuário. */
    @Transactional(readOnly = true)
    public List<ClienteResponse> sugerir(Long usuarioId, String busca) {
        String trecho = busca == null ? "" : busca.trim();
        return clienteRepository.findTop10ByUsuarioIdAndNomeContainingIgnoreCaseOrderByNomeAsc(usuarioId, trecho).stream()
                .map(ClienteResponse::de)
                .toList();
    }

    /** Usa o cliente do usuário com o mesmo nome (sem diferenciar maiúsculas) ou cadastra um novo para ele. */
    @Transactional
    public Cliente obterOuCriar(String nome, Usuario dono) {
        String nomeLimpo = nome.trim().replaceAll("\\s+", " ");
        return clienteRepository.findByUsuarioIdAndNomeIgnoreCase(dono.getId(), nomeLimpo)
                .orElseGet(() -> clienteRepository.save(new Cliente(nomeLimpo, dono)));
    }
}
