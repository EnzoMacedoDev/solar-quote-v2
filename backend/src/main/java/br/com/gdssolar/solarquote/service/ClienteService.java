package br.com.gdssolar.solarquote.service;

import br.com.gdssolar.solarquote.dto.cliente.ClienteResponse;
import br.com.gdssolar.solarquote.entity.Cliente;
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

    /** Sugestões para o campo "Nome do cliente" (até 10). */
    @Transactional(readOnly = true)
    public List<ClienteResponse> sugerir(String busca) {
        String trecho = busca == null ? "" : busca.trim();
        return clienteRepository.findTop10ByNomeContainingIgnoreCaseOrderByNomeAsc(trecho).stream()
                .map(ClienteResponse::de)
                .toList();
    }

    /** Usa o cliente com o mesmo nome (sem diferenciar maiúsculas) ou cadastra um novo. */
    @Transactional
    public Cliente obterOuCriar(String nome) {
        String nomeLimpo = nome.trim().replaceAll("\\s+", " ");
        return clienteRepository.findByNomeIgnoreCase(nomeLimpo)
                .orElseGet(() -> clienteRepository.save(new Cliente(nomeLimpo)));
    }
}
