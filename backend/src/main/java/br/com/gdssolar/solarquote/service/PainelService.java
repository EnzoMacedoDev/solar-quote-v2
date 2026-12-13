package br.com.gdssolar.solarquote.service;

import br.com.gdssolar.solarquote.domain.enums.FiltroSituacao;
import br.com.gdssolar.solarquote.dto.painel.PainelRequest;
import br.com.gdssolar.solarquote.dto.painel.PainelResponse;
import br.com.gdssolar.solarquote.entity.PainelSolar;
import br.com.gdssolar.solarquote.exception.RecursoNaoEncontradoException;
import br.com.gdssolar.solarquote.exception.RegraNegocioException;
import br.com.gdssolar.solarquote.repository.PainelSolarRepository;
import br.com.gdssolar.solarquote.repository.SistemaFotovoltaicoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
public class PainelService {

    private final PainelSolarRepository painelRepository;
    private final SistemaFotovoltaicoRepository sistemaRepository;

    public PainelService(PainelSolarRepository painelRepository, SistemaFotovoltaicoRepository sistemaRepository) {
        this.painelRepository = painelRepository;
        this.sistemaRepository = sistemaRepository;
    }

    @Transactional(readOnly = true)
    public List<PainelResponse> listar(String busca, FiltroSituacao situacao) {
        String padrao = "%" + (busca == null ? "" : busca.trim().toLowerCase(Locale.ROOT)) + "%";

        List<PainelSolar> paineis = switch (situacao == null ? FiltroSituacao.TODOS : situacao) {
            case TODOS -> painelRepository.pesquisar(padrao);
            case ATIVOS -> painelRepository.pesquisarPorSituacao(padrao, true);
            case INATIVOS -> painelRepository.pesquisarPorSituacao(padrao, false);
        };

        return paineis.stream().map(PainelResponse::de).toList();
    }

    /** Painéis que podem ser escolhidos na calculadora e em novos orçamentos. */
    @Transactional(readOnly = true)
    public List<PainelResponse> listarAtivos() {
        return painelRepository.findByAtivoTrueOrderByNomeAsc().stream().map(PainelResponse::de).toList();
    }

    @Transactional(readOnly = true)
    public PainelResponse buscar(Long id) {
        return PainelResponse.de(encontrar(id));
    }

    @Transactional
    public PainelResponse criar(PainelRequest dados) {
        String nome = dados.nome().trim();
        if (painelRepository.existsByNomeIgnoreCase(nome)) {
            throw new RegraNegocioException("Já existe um painel com o nome \"" + nome + "\".");
        }

        PainelSolar painel = new PainelSolar();
        preencher(painel, dados);
        return PainelResponse.de(painelRepository.save(painel));
    }

    @Transactional
    public PainelResponse atualizar(Long id, PainelRequest dados) {
        PainelSolar painel = encontrar(id);

        String nome = dados.nome().trim();
        if (painelRepository.existsByNomeIgnoreCaseAndIdNot(nome, id)) {
            throw new RegraNegocioException("Já existe outro painel com o nome \"" + nome + "\".");
        }

        preencher(painel, dados);
        return PainelResponse.de(painelRepository.save(painel));
    }

    @Transactional
    public PainelResponse alterarSituacao(Long id, boolean ativo) {
        PainelSolar painel = encontrar(id);
        painel.setAtivo(ativo);
        return PainelResponse.de(painelRepository.save(painel));
    }

    /**
     * Exclui o painel, desde que nunca tenha sido usado em um orçamento.
     * Painéis usados devem ser desativados, para preservar o histórico.
     */
    @Transactional
    public void excluir(Long id) {
        PainelSolar painel = encontrar(id);
        long usos = sistemaRepository.countByPainelId(id);
        if (usos > 0) {
            // o catálogo de painéis é da empresa: a contagem inclui orçamentos de todos os usuários
            throw new RegraNegocioException("O painel \"" + painel.getNome()
                    + "\" já foi usado em orçamentos e não pode ser excluído."
                    + " Desative-o para que não apareça em novos orçamentos.");
        }
        painelRepository.delete(painel);
    }

    private PainelSolar encontrar(Long id) {
        return painelRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Painel não encontrado."));
    }

    private static void preencher(PainelSolar painel, PainelRequest dados) {
        painel.setNome(dados.nome().trim());
        painel.setFabricante(dados.fabricante().trim());
        painel.setPotenciaWp(dados.potenciaWp());
        painel.setPreco(dados.preco());
    }
}
