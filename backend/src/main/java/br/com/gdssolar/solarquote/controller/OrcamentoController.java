package br.com.gdssolar.solarquote.controller;

import br.com.gdssolar.solarquote.domain.enums.StatusOrcamento;
import br.com.gdssolar.solarquote.dto.comum.PaginaResponse;
import br.com.gdssolar.solarquote.dto.orcamento.ContagemOrcamentosResponse;
import br.com.gdssolar.solarquote.dto.orcamento.HistoricoStatusResponse;
import br.com.gdssolar.solarquote.dto.orcamento.OrcamentoDetalheResponse;
import br.com.gdssolar.solarquote.dto.orcamento.OrcamentoRequest;
import br.com.gdssolar.solarquote.dto.orcamento.OrcamentoResumoResponse;
import br.com.gdssolar.solarquote.dto.orcamento.StatusOrcamentoRequest;
import br.com.gdssolar.solarquote.security.UsuarioAutenticado;
import br.com.gdssolar.solarquote.service.OrcamentoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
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
@RequestMapping("/api/orcamentos")
public class OrcamentoController {

    private final OrcamentoService orcamentoService;

    public OrcamentoController(OrcamentoService orcamentoService) {
        this.orcamentoService = orcamentoService;
    }

    /** GET /api/orcamentos?busca=paulo&status=APROVADO&pagina=0&tamanho=20 (mais recentes primeiro) */
    @GetMapping
    public PaginaResponse<OrcamentoResumoResponse> listar(@RequestParam(required = false) String busca,
                                                          @RequestParam(required = false) StatusOrcamento status,
                                                          @RequestParam(defaultValue = "0") int pagina,
                                                          @RequestParam(defaultValue = "20") int tamanho) {
        return orcamentoService.listar(busca, status, pagina, tamanho);
    }

    /** Quantidade de orçamentos no total e por status. */
    @GetMapping("/contagem")
    public ContagemOrcamentosResponse contar() {
        return orcamentoService.contar();
    }

    @GetMapping("/{id}")
    public OrcamentoDetalheResponse buscar(@PathVariable Long id) {
        return orcamentoService.buscar(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrcamentoDetalheResponse criar(@Valid @RequestBody OrcamentoRequest dados,
                                          @AuthenticationPrincipal UsuarioAutenticado usuario) {
        return orcamentoService.criar(dados, usuario);
    }

    @PutMapping("/{id}")
    public OrcamentoDetalheResponse atualizar(@PathVariable Long id, @Valid @RequestBody OrcamentoRequest dados) {
        return orcamentoService.atualizar(id, dados);
    }

    /** Corpo: { "status": "ENVIADO" } */
    @PatchMapping("/{id}/status")
    public OrcamentoDetalheResponse alterarStatus(@PathVariable Long id,
                                                  @Valid @RequestBody StatusOrcamentoRequest dados,
                                                  @AuthenticationPrincipal UsuarioAutenticado usuario) {
        return orcamentoService.alterarStatus(id, dados.status(), usuario);
    }

    @GetMapping("/{id}/historico")
    public List<HistoricoStatusResponse> historico(@PathVariable Long id) {
        return orcamentoService.historico(id);
    }

    /** Exclusão lógica. */
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable Long id) {
        orcamentoService.excluir(id);
    }
}
