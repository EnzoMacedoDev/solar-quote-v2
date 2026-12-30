package br.com.gdssolar.solarquote.service;

import br.com.gdssolar.solarquote.domain.calculo.Dimensionamento;
import br.com.gdssolar.solarquote.domain.calculo.DimensionamentoCalculator;
import br.com.gdssolar.solarquote.domain.enums.StatusOrcamento;
import br.com.gdssolar.solarquote.dto.comum.PaginaResponse;
import br.com.gdssolar.solarquote.dto.orcamento.ContagemOrcamentosResponse;
import br.com.gdssolar.solarquote.dto.orcamento.HistoricoStatusResponse;
import br.com.gdssolar.solarquote.dto.orcamento.ItemOrcamentoRequest;
import br.com.gdssolar.solarquote.dto.orcamento.OrcamentoDetalheResponse;
import br.com.gdssolar.solarquote.dto.orcamento.OrcamentoRequest;
import br.com.gdssolar.solarquote.dto.orcamento.OrcamentoResumoResponse;
import br.com.gdssolar.solarquote.entity.HistoricoStatusOrcamento;
import br.com.gdssolar.solarquote.entity.ItemOrcamento;
import br.com.gdssolar.solarquote.entity.Orcamento;
import br.com.gdssolar.solarquote.entity.PainelSolar;
import br.com.gdssolar.solarquote.entity.SistemaFotovoltaico;
import br.com.gdssolar.solarquote.entity.Usuario;
import br.com.gdssolar.solarquote.exception.RecursoNaoEncontradoException;
import br.com.gdssolar.solarquote.exception.RegraNegocioException;
import br.com.gdssolar.solarquote.mapper.OrcamentoMapper;
import br.com.gdssolar.solarquote.repository.HistoricoStatusOrcamentoRepository;
import br.com.gdssolar.solarquote.repository.OrcamentoRepository;
import br.com.gdssolar.solarquote.repository.PainelSolarRepository;
import br.com.gdssolar.solarquote.repository.UsuarioRepository;
import br.com.gdssolar.solarquote.security.UsuarioAutenticado;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.EnumMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/**
 * Orçamentos são individuais: cada usuário só lista, vê, edita e exclui os que criou.
 * Tentar acessar o orçamento de outro usuário responde "não encontrado".
 */
@Service
public class OrcamentoService {

    /** Tipos de oferta aceitos (texto mostrado na faixa do PDF). */
    private static final Set<String> TIPOS_OFERTA = Set.of("BLACK FRIDAY", "PROMOÇÃO");

    private static final int TAMANHO_MAXIMO_PAGINA = 100;

    private final OrcamentoRepository orcamentoRepository;
    private final PainelSolarRepository painelRepository;
    private final UsuarioRepository usuarioRepository;
    private final HistoricoStatusOrcamentoRepository historicoRepository;
    private final ClienteService clienteService;
    private final CodigoOrcamentoService codigoService;

    public OrcamentoService(OrcamentoRepository orcamentoRepository,
                            PainelSolarRepository painelRepository,
                            UsuarioRepository usuarioRepository,
                            HistoricoStatusOrcamentoRepository historicoRepository,
                            ClienteService clienteService,
                            CodigoOrcamentoService codigoService) {
        this.orcamentoRepository = orcamentoRepository;
        this.painelRepository = painelRepository;
        this.usuarioRepository = usuarioRepository;
        this.historicoRepository = historicoRepository;
        this.clienteService = clienteService;
        this.codigoService = codigoService;
    }

    @Transactional(readOnly = true)
    public PaginaResponse<OrcamentoResumoResponse> listar(UsuarioAutenticado usuario, String busca, StatusOrcamento status,
                                                          int pagina, int tamanho) {
        String padrao = "%" + (busca == null ? "" : busca.trim().toLowerCase(Locale.ROOT)) + "%";
        Pageable paginacao = PageRequest.of(
                Math.max(pagina, 0),
                Math.clamp(tamanho, 1, TAMANHO_MAXIMO_PAGINA),
                Sort.by(Sort.Direction.DESC, "criadoEm").and(Sort.by(Sort.Direction.DESC, "id")));

        Page<Orcamento> resultado = status == null
                ? orcamentoRepository.pesquisar(usuario.id(), padrao, paginacao)
                : orcamentoRepository.pesquisarPorStatus(usuario.id(), padrao, status, paginacao);

        return PaginaResponse.de(resultado, OrcamentoMapper::resumo);
    }

    @Transactional(readOnly = true)
    public ContagemOrcamentosResponse contar(UsuarioAutenticado usuario) {
        Map<StatusOrcamento, Long> porStatus = new EnumMap<>(StatusOrcamento.class);
        for (StatusOrcamento status : StatusOrcamento.values()) {
            porStatus.put(status, 0L);
        }
        for (Object[] linha : orcamentoRepository.contarPorStatus(usuario.id())) {
            porStatus.put((StatusOrcamento) linha[0], (Long) linha[1]);
        }
        long total = porStatus.values().stream().mapToLong(Long::longValue).sum();
        return new ContagemOrcamentosResponse(total, porStatus);
    }

    @Transactional(readOnly = true)
    public OrcamentoDetalheResponse buscar(Long id, UsuarioAutenticado usuario) {
        return OrcamentoMapper.detalhe(encontrar(id, usuario));
    }

    /**
     * Cria o orçamento com status "Não enviado":
     * valida o painel, reaproveita ou cadastra o cliente, recalcula o dimensionamento,
     * grava itens e registra o status inicial no histórico.
     */
    @Transactional
    public OrcamentoDetalheResponse criar(OrcamentoRequest dados, UsuarioAutenticado autenticado) {
        PainelSolar painel = encontrarPainel(dados.painelId());
        if (!painel.isAtivo()) {
            throw new RegraNegocioException("O painel \"" + painel.getNome()
                    + "\" está inativo e não pode ser usado em novos orçamentos.");
        }

        Usuario usuario = usuarioRepository.getReferenceById(autenticado.id());

        Orcamento orcamento = new Orcamento();
        orcamento.setCodigo(codigoService.proximoCodigo());
        orcamento.setStatus(StatusOrcamento.NAO_ENVIADO);
        orcamento.setCriadoPor(usuario);
        preencherDadosGerais(orcamento, dados, usuario);
        orcamento.definirSistema(montarSistema(new SistemaFotovoltaico(), painel, dados.quantidadePaineis()));
        orcamento.substituirItens(montarItens(dados.itensOuVazio()));

        Orcamento salvo = orcamentoRepository.save(orcamento);
        historicoRepository.save(new HistoricoStatusOrcamento(salvo, null, StatusOrcamento.NAO_ENVIADO, usuario));

        return OrcamentoMapper.detalhe(salvo);
    }

    /**
     * Atualiza os dados do orçamento (o status muda só por alterarStatus).
     * Se o painel continuar o mesmo, os dados do painel da época são mantidos e o
     * dimensionamento é refeito com a potência da época. Se o painel mudar,
     * o novo precisa estar ativo e seus dados atuais são copiados.
     */
    @Transactional
    public OrcamentoDetalheResponse atualizar(Long id, OrcamentoRequest dados, UsuarioAutenticado autenticado) {
        Orcamento orcamento = encontrar(id, autenticado);
        SistemaFotovoltaico sistema = orcamento.getSistema();

        if (sistema.getPainel().getId().equals(dados.painelId())) {
            Dimensionamento calculo = DimensionamentoCalculator.calcular(
                    dados.quantidadePaineis(), sistema.getPainelPotenciaWp());
            sistema.setQuantidadePaineis(dados.quantidadePaineis());
            sistema.setPotenciaTotalWp(calculo.potenciaTotalWp());
            sistema.setPotenciaKwp(calculo.potenciaKwp());
            sistema.setGeracaoMensalKwh(calculo.geracaoMensalKwh());
        } else {
            PainelSolar novoPainel = encontrarPainel(dados.painelId());
            if (!novoPainel.isAtivo()) {
                throw new RegraNegocioException("O painel \"" + novoPainel.getNome()
                        + "\" está inativo e não pode ser escolhido.");
            }
            montarSistema(sistema, novoPainel, dados.quantidadePaineis());
        }

        preencherDadosGerais(orcamento, dados, orcamento.getCriadoPor());
        orcamento.substituirItens(montarItens(dados.itensOuVazio()));
        orcamento.setAtualizadoEm(Instant.now());

        return OrcamentoMapper.detalhe(orcamentoRepository.saveAndFlush(orcamento));
    }

    /** Muda o status e registra no histórico. Escolher o status atual não faz nada. */
    @Transactional
    public OrcamentoDetalheResponse alterarStatus(Long id, StatusOrcamento novoStatus, UsuarioAutenticado autenticado) {
        Orcamento orcamento = encontrar(id, autenticado);
        StatusOrcamento anterior = orcamento.getStatus();

        if (anterior != novoStatus) {
            orcamento.setStatus(novoStatus);
            orcamento.setAtualizadoEm(Instant.now());
            Usuario usuario = usuarioRepository.getReferenceById(autenticado.id());
            historicoRepository.save(new HistoricoStatusOrcamento(orcamento, anterior, novoStatus, usuario));
        }

        return OrcamentoMapper.detalhe(orcamento);
    }

    /** Exclusão lógica: some das listas e indicadores, mas continua no banco. */
    @Transactional
    public void excluir(Long id, UsuarioAutenticado usuario) {
        Orcamento orcamento = encontrar(id, usuario);
        orcamento.setExcluidoEm(Instant.now());
    }

    @Transactional(readOnly = true)
    public List<HistoricoStatusResponse> historico(Long id, UsuarioAutenticado usuario) {
        encontrar(id, usuario);
        return historicoRepository.listarPorOrcamento(id).stream().map(HistoricoStatusResponse::de).toList();
    }

    private void preencherDadosGerais(Orcamento orcamento, OrcamentoRequest dados, Usuario dono) {
        orcamento.setCliente(clienteService.obterOuCriar(dados.clienteNome(), dono));
        orcamento.setLocalInstalacao(dados.localInstalacao().trim());
        orcamento.setTelefone(dados.telefone());
        orcamento.setTelefoneWhatsapp(dados.telefone() != null && Boolean.TRUE.equals(dados.telefoneWhatsapp()));
        orcamento.setValorEntrada(dados.valorEntrada());
        orcamento.setValorInstalacao(dados.valorInstalacao());
        orcamento.setValorTotal(dados.valorTotal());

        BigDecimal semDesconto = dados.valorSemDesconto();
        if (semDesconto != null && semDesconto.compareTo(dados.valorTotal()) <= 0) {
            throw new RegraNegocioException("O valor sem desconto (\"De\") precisa ser maior que o valor total.");
        }
        String nomeOferta = dados.nomeOferta() == null ? null : dados.nomeOferta().trim();
        if (semDesconto != null && (nomeOferta == null || !TIPOS_OFERTA.contains(nomeOferta))) {
            throw new RegraNegocioException("Escolha o tipo da oferta: Black Friday ou Promoção.");
        }
        orcamento.setValorSemDesconto(semDesconto);
        orcamento.setNomeOferta(semDesconto == null ? null : nomeOferta);
    }

    /** Copia os dados atuais do painel e calcula com a regra oficial. */
    private static SistemaFotovoltaico montarSistema(SistemaFotovoltaico sistema, PainelSolar painel, int quantidade) {
        Dimensionamento calculo = DimensionamentoCalculator.calcular(quantidade, painel.getPotenciaWp());

        sistema.setPainel(painel);
        sistema.setPainelNome(painel.getNome());
        sistema.setPainelFabricante(painel.getFabricante());
        sistema.setPainelPotenciaWp(painel.getPotenciaWp());
        sistema.setPainelPreco(painel.getPreco());
        sistema.setQuantidadePaineis(quantidade);
        sistema.setPotenciaTotalWp(calculo.potenciaTotalWp());
        sistema.setPotenciaKwp(calculo.potenciaKwp());
        sistema.setGeracaoMensalKwh(calculo.geracaoMensalKwh());
        return sistema;
    }

    private static List<ItemOrcamento> montarItens(List<ItemOrcamentoRequest> itens) {
        return itens.stream().map(dado -> {
            ItemOrcamento item = new ItemOrcamento();
            item.setDescricao(dado.descricao().trim());
            item.setQuantidade(dado.quantidade());
            item.setUnidade(dado.unidade() == null || dado.unidade().isBlank() ? null : dado.unidade().trim());
            return item;
        }).toList();
    }

    /** Só encontra orçamentos do próprio usuário. */
    private Orcamento encontrar(Long id, UsuarioAutenticado usuario) {
        return orcamentoRepository.buscarAtivo(id, usuario.id())
                .orElseThrow(() -> new RecursoNaoEncontradoException("Orçamento não encontrado."));
    }

    private PainelSolar encontrarPainel(Long id) {
        return painelRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Painel não encontrado."));
    }
}
