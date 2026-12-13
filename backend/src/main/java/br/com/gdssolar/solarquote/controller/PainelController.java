package br.com.gdssolar.solarquote.controller;

import br.com.gdssolar.solarquote.domain.enums.FiltroSituacao;
import br.com.gdssolar.solarquote.dto.painel.PainelRequest;
import br.com.gdssolar.solarquote.dto.painel.PainelResponse;
import br.com.gdssolar.solarquote.dto.painel.PainelSituacaoRequest;
import br.com.gdssolar.solarquote.service.PainelService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/paineis")
public class PainelController {

    private final PainelService painelService;

    public PainelController(PainelService painelService) {
        this.painelService = painelService;
    }

    /** GET /api/paineis?busca=astro&situacao=ATIVOS */
    @GetMapping
    public List<PainelResponse> listar(@RequestParam(required = false) String busca,
                                       @RequestParam(defaultValue = "TODOS") FiltroSituacao situacao) {
        return painelService.listar(busca, situacao);
    }

    /** Somente ativos: usado pela calculadora e pelos orçamentos. */
    @GetMapping("/ativos")
    public List<PainelResponse> listarAtivos() {
        return painelService.listarAtivos();
    }

    @GetMapping("/{id}")
    public PainelResponse buscar(@PathVariable Long id) {
        return painelService.buscar(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PainelResponse criar(@Valid @RequestBody PainelRequest dados) {
        return painelService.criar(dados);
    }

    @PutMapping("/{id}")
    public PainelResponse atualizar(@PathVariable Long id, @Valid @RequestBody PainelRequest dados) {
        return painelService.atualizar(id, dados);
    }

    /** Ativa ou desativa: corpo { "ativo": true|false } */
    @PatchMapping("/{id}/situacao")
    public PainelResponse alterarSituacao(@PathVariable Long id, @Valid @RequestBody PainelSituacaoRequest dados) {
        return painelService.alterarSituacao(id, dados.ativo());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable Long id) {
        painelService.excluir(id);
    }
}
