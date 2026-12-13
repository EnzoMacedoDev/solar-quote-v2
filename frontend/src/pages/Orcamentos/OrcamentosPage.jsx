import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Download, Eye, FileText, Pencil, Plus, RefreshCw, Search, SearchX, Trash2, TriangleAlert } from "lucide-react";
import ContadoresStatus from "../../components/orcamentos/ContadoresStatus";
import OrcamentoDetalheModal from "../../components/orcamentos/OrcamentoDetalheModal";
import OrcamentoFormModal from "../../components/orcamentos/OrcamentoFormModal";
import OrcamentosTabela from "../../components/orcamentos/OrcamentosTabela";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import EmptyState from "../../components/ui/EmptyState";
import Input from "../../components/ui/Input";
import PageHeader from "../../components/ui/PageHeader";
import Pagination from "../../components/ui/Pagination";
import { PageLoader } from "../../components/ui/Spinner";
import { useDebounce } from "../../hooks/useDebounce";
import { useContagemOrcamentos, useOrcamentos } from "../../hooks/useOrcamentos";
import { usePdfOrcamento } from "../../hooks/usePdfOrcamento";
import { useToast } from "../../hooks/useToast";
import { buscarOrcamento, excluirOrcamento } from "../../services/orcamentoService";
import { cn } from "../../utils/cn";
import { ORDEM_STATUS, STATUS_ORCAMENTO } from "../../utils/statusOrcamento";

export default function OrcamentosPage() {
  const [parametros] = useSearchParams();
  const [busca, setBusca] = useState("");
  // ?status=APROVADO (vindo do Dashboard) já abre a lista filtrada
  const [status, setStatus] = useState(() => (ORDEM_STATUS.includes(parametros.get("status")) ? parametros.get("status") : ""));
  const [pagina, setPagina] = useState(0);
  // formulario: null (fechado) · { inicial } (novo) · { orcamento } (edição)
  const [formulario, setFormulario] = useState(null);
  const [visualizandoId, setVisualizandoId] = useState(null);
  const [carregandoEdicaoId, setCarregandoEdicaoId] = useState(null);
  const [paraExcluir, setParaExcluir] = useState(null);
  const toast = useToast();
  const pdf = usePdfOrcamento();
  const location = useLocation();
  const navigate = useNavigate();

  // vindo da calculadora: abre um novo orçamento já com painel e quantidade
  useEffect(() => {
    const vindoDaCalculadora = location.state?.novoOrcamento;
    if (vindoDaCalculadora) {
      setFormulario({ inicial: vindoDaCalculadora });
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.state, location.pathname, navigate]);

  const buscaAtrasada = useDebounce(busca.trim());
  const lista = useOrcamentos({ busca: buscaAtrasada, status, pagina });
  const { contagem, recarregar: recarregarContagem } = useContagemOrcamentos();

  const filtrando = buscaAtrasada !== "" || status !== "";

  const mudarBusca = (valor) => {
    setBusca(valor);
    setPagina(0);
  };
  const mudarStatus = (valor) => {
    setStatus(valor);
    setPagina(0);
  };

  const atualizarTudo = () => {
    lista.recarregar();
    recarregarContagem();
  };

  const aoSalvar = () => {
    const eraNovo = !formulario?.orcamento;
    setFormulario(null);
    if (eraNovo && pagina !== 0) {
      setPagina(0); // a lista recarrega ao trocar de página
      recarregarContagem();
    } else {
      atualizarTudo();
    }
  };

  const abrirNovo = () => setFormulario({ inicial: {} });

  const abrirEdicao = async (id) => {
    setCarregandoEdicaoId(id);
    try {
      setFormulario({ orcamento: await buscarOrcamento(id) });
    } catch (e) {
      toast.error(e.mensagem, "Não foi possível abrir o orçamento");
    } finally {
      setCarregandoEdicaoId(null);
    }
  };

  const confirmarExclusao = async () => {
    try {
      await excluirOrcamento(paraExcluir.id);
      toast.success(`${paraExcluir.codigo} · ${paraExcluir.clienteNome}`, "Orçamento excluído");
      setVisualizandoId(null);
      if (lista.conteudo.length === 1 && pagina > 0) setPagina(pagina - 1);
      else lista.recarregar();
      recarregarContagem();
    } catch (e) {
      toast.error(e.mensagem, "Não foi possível excluir");
      throw e;
    }
  };

  const acoes = (o) => (
    <div className="flex items-center justify-end gap-1">
      <Button size="sm" variant="ghost" icon={Eye} onClick={() => setVisualizandoId(o.id)} aria-label={`Visualizar ${o.codigo}`} title="Visualizar" />
      <Button size="sm" variant="ghost" icon={Download} loading={pdf.gerando === o.id} onClick={() => pdf.baixar(o)} aria-label={`Baixar PDF de ${o.codigo}`} title="Baixar PDF" />
      <Button size="sm" variant="ghost" icon={Pencil} loading={carregandoEdicaoId === o.id} onClick={() => abrirEdicao(o.id)} aria-label={`Editar ${o.codigo}`} title="Editar" />
      <Button size="sm" variant="danger-ghost" icon={Trash2} onClick={() => setParaExcluir(o)} aria-label={`Excluir ${o.codigo}`} title="Excluir" />
    </div>
  );

  let conteudo;
  if (lista.erro) {
    conteudo = (
      <EmptyState
        icon={TriangleAlert}
        title="Não foi possível carregar os orçamentos"
        description={lista.erro}
        action={<Button icon={RefreshCw} onClick={lista.recarregar}>Tentar novamente</Button>}
      />
    );
  } else if (lista.carregando && lista.conteudo.length === 0) {
    conteudo = <PageLoader texto="Carregando orçamentos…" />;
  } else if (lista.conteudo.length === 0) {
    conteudo = filtrando ? (
      <EmptyState
        icon={SearchX}
        title="Nenhum orçamento encontrado"
        description={status ? `Nenhum orçamento "${STATUS_ORCAMENTO[status].rotulo}" com essa pesquisa.` : "Ajuste a pesquisa por cliente."}
      />
    ) : (
      <EmptyState
        icon={FileText}
        title="Nenhum orçamento cadastrado"
        description="Crie o primeiro orçamento para acompanhar as propostas comerciais."
        action={<Button variant="primary" icon={Plus} onClick={abrirNovo}>Novo orçamento</Button>}
      />
    );
  } else {
    conteudo = (
      <div className={cn("transition-opacity", lista.carregando && "opacity-60")}>
        <OrcamentosTabela orcamentos={lista.conteudo} acoes={acoes} />
        <Pagination
          pagina={lista.pagina}
          tamanho={lista.tamanho}
          totalElementos={lista.totalElementos}
          totalPaginas={lista.totalPaginas}
          onChange={setPagina}
        />
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title="Orçamentos"
        description="Crie e acompanhe as propostas comerciais."
        actions={<Button variant="primary" icon={Plus} onClick={abrirNovo}>Novo orçamento</Button>}
      />

      <div className="space-y-6">
        <ContadoresStatus contagem={contagem} selecionado={status} onSelecionar={mudarStatus} />

        <Card className="overflow-hidden">
          <div className="border-b border-slate-100 p-4">
            <Input
              icon={Search}
              type="search"
              placeholder="Buscar por nome do cliente"
              value={busca}
              onChange={(e) => mudarBusca(e.target.value)}
              aria-label="Buscar orçamentos por cliente"
              className="w-full sm:max-w-sm"
            />
          </div>
          {conteudo}
        </Card>
      </div>

      <OrcamentoFormModal
        open={Boolean(formulario)}
        orcamento={formulario?.orcamento}
        inicial={formulario?.inicial}
        onClose={() => setFormulario(null)}
        onSalvo={aoSalvar}
      />

      <OrcamentoDetalheModal
        orcamentoId={visualizandoId}
        onClose={() => setVisualizandoId(null)}
        onAlterado={atualizarTudo}
        onEditar={(orcamento) => {
          setVisualizandoId(null);
          setFormulario({ orcamento });
        }}
        onExcluir={(orcamento) => setParaExcluir(orcamento)}
      />

      <ConfirmDialog
        open={Boolean(paraExcluir)}
        onClose={() => setParaExcluir(null)}
        onConfirm={confirmarExclusao}
        title="Excluir orçamento"
        confirmLabel="Excluir orçamento"
        message={
          paraExcluir && (
            <>
              O orçamento <strong className="font-medium text-slate-900">{paraExcluir.codigo}</strong> de{" "}
              <strong className="font-medium text-slate-900">{paraExcluir.clienteNome}</strong> deixará de aparecer na lista
              e nos indicadores. O registro continua guardado no banco para o histórico comercial.
            </>
          )
        }
      />
    </>
  );
}
