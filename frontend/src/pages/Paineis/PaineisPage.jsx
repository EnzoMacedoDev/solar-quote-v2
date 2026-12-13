import { useMemo, useState } from "react";
import { Plus, RefreshCw, Search, SearchX, SolarPanel, TriangleAlert } from "lucide-react";
import PainelFormModal from "../../components/paineis/PainelFormModal";
import PaineisTabela from "../../components/paineis/PaineisTabela";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import EmptyState from "../../components/ui/EmptyState";
import Input from "../../components/ui/Input";
import PageHeader from "../../components/ui/PageHeader";
import SegmentedControl from "../../components/ui/SegmentedControl";
import { PageLoader } from "../../components/ui/Spinner";
import { useDebounce } from "../../hooks/useDebounce";
import { usePaineis } from "../../hooks/usePaineis";
import { useToast } from "../../hooks/useToast";
import { alterarSituacaoPainel, excluirPainel } from "../../services/painelService";
import { cn } from "../../utils/cn";

const OPCOES_SITUACAO = [
  { value: "TODOS", label: "Todos" },
  { value: "ATIVOS", label: "Ativos" },
  { value: "INATIVOS", label: "Inativos" },
];

export default function PaineisPage() {
  const toast = useToast();
  const [busca, setBusca] = useState("");
  const [situacao, setSituacao] = useState("TODOS");
  const buscaAtrasada = useDebounce(busca.trim());
  const { paineis, carregando, erro, recarregar, substituir } = usePaineis({ busca: buscaAtrasada, situacao });

  const [formulario, setFormulario] = useState({ aberto: false, painel: null });
  const [paraExcluir, setParaExcluir] = useState(null);
  const [alterandoId, setAlterandoId] = useState(null);

  const filtrando = buscaAtrasada !== "" || situacao !== "TODOS";
  const fabricantes = useMemo(
    () => [...new Set(paineis.map((p) => p.fabricante))].sort((a, b) => a.localeCompare(b)),
    [paineis]
  );

  const abrirNovo = () => setFormulario({ aberto: true, painel: null });
  const abrirEdicao = (painel) => setFormulario({ aberto: true, painel });
  const fecharFormulario = () => setFormulario((atual) => ({ ...atual, aberto: false }));

  const aoSalvar = () => {
    fecharFormulario();
    recarregar();
  };

  const alternarSituacao = async (painel) => {
    setAlterandoId(painel.id);
    try {
      const atualizado = await alterarSituacaoPainel(painel.id, !painel.ativo);
      if (situacao === "TODOS") substituir(atualizado);
      else recarregar();
      toast.success(atualizado.nome, atualizado.ativo ? "Painel ativado" : "Painel desativado");
    } catch (e) {
      toast.error(e.mensagem, "Não foi possível alterar o painel");
    } finally {
      setAlterandoId(null);
    }
  };

  const confirmarExclusao = async () => {
    try {
      await excluirPainel(paraExcluir.id);
      toast.success(paraExcluir.nome, "Painel excluído");
      recarregar();
    } catch (e) {
      toast.error(e.mensagem, "Não foi possível excluir");
      throw e;
    }
  };

  let conteudo;
  if (erro) {
    conteudo = (
      <EmptyState
        icon={TriangleAlert}
        title="Não foi possível carregar os painéis"
        description={erro}
        action={<Button icon={RefreshCw} onClick={recarregar}>Tentar novamente</Button>}
      />
    );
  } else if (carregando && paineis.length === 0) {
    conteudo = <PageLoader texto="Carregando painéis…" />;
  } else if (paineis.length === 0) {
    conteudo = filtrando ? (
      <EmptyState icon={SearchX} title="Nenhum painel encontrado" description="Ajuste a pesquisa ou o filtro de situação." />
    ) : (
      <EmptyState
        icon={SolarPanel}
        title="Nenhum painel cadastrado"
        description="Cadastre os modelos de painéis para usá-los na calculadora e nos orçamentos."
        action={<Button variant="primary" icon={Plus} onClick={abrirNovo}>Cadastrar painel</Button>}
      />
    );
  } else {
    conteudo = (
      <div className={cn("transition-opacity", carregando && "opacity-60")}>
        <PaineisTabela
          paineis={paineis}
          alterandoId={alterandoId}
          onEditar={abrirEdicao}
          onAlternarSituacao={alternarSituacao}
          onExcluir={setParaExcluir}
        />
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title="Painéis solares"
        description="Gerencie os modelos de painéis usados na calculadora e nos orçamentos."
        actions={<Button variant="primary" icon={Plus} onClick={abrirNovo}>Novo painel</Button>}
      />

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <Input
            icon={Search}
            type="search"
            placeholder="Buscar por nome ou fabricante"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            aria-label="Buscar painéis"
            className="w-full sm:max-w-sm"
          />
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-slate-500 sm:hidden lg:inline">
              {!erro && !(carregando && paineis.length === 0) &&
                `${paineis.length} ${paineis.length === 1 ? "painel" : "painéis"}`}
            </span>
            <SegmentedControl label="Filtrar por situação" options={OPCOES_SITUACAO} value={situacao} onChange={setSituacao} />
          </div>
        </div>
        {conteudo}
      </Card>

      <PainelFormModal
        open={formulario.aberto}
        painel={formulario.painel}
        fabricantes={fabricantes}
        onClose={fecharFormulario}
        onSalvo={aoSalvar}
      />

      <ConfirmDialog
        open={Boolean(paraExcluir)}
        onClose={() => setParaExcluir(null)}
        onConfirm={confirmarExclusao}
        title="Excluir painel"
        confirmLabel="Excluir painel"
        message={
          paraExcluir && (
            <>
              O painel <strong className="font-medium text-slate-900">{paraExcluir.nome}</strong> será excluído
              permanentemente. Se ele apenas saiu de linha, prefira <strong className="font-medium text-slate-900">desativar</strong>:
              assim ele some da calculadora e dos novos orçamentos, mas continua no histórico.
            </>
          )
        }
      />
    </>
  );
}
