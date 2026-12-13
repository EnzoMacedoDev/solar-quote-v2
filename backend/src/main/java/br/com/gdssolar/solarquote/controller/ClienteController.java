package br.com.gdssolar.solarquote.controller;

import br.com.gdssolar.solarquote.dto.cliente.ClienteResponse;
import br.com.gdssolar.solarquote.security.UsuarioAutenticado;
import br.com.gdssolar.solarquote.service.ClienteService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/clientes")
public class ClienteController {

    private final ClienteService clienteService;

    public ClienteController(ClienteService clienteService) {
        this.clienteService = clienteService;
    }

    /** GET /api/clientes?busca=pau → até 10 sugestões */
    @GetMapping
    public List<ClienteResponse> sugerir(@RequestParam(required = false) String busca,
                                         @AuthenticationPrincipal UsuarioAutenticado usuario) {
        return clienteService.sugerir(usuario.id(), busca);
    }
}
