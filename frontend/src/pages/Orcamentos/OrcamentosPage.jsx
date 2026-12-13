import { useState } from "react";
import { FileText, Plus, RefreshCw, Search, SearchX, TriangleAlert } from "lucide-react";
import ContadoresStatus from "../../components/orcamentos/ContadoresStatus";
import OrcamentoFormModal from "../../components/orcamentos/OrcamentoFormModal";
import OrcamentosTabela from "../../components/orcamentos/OrcamentosTabela";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import Input from "../../components/ui/Input";
import PageHeader from "../../components/ui/PageHeader";
import Pagination from "../../components/ui/Pagination";
import { PageLoader } from "../../components/ui/Spinner";
import { useDebounce } from "../../hooks/useDebounce";
import { useContagemOrcamentos, useOrcamentos } from "../../hooks/useOrcamentos";
import { cn } from "../../utils/cn";
import { STATUS_ORCAMENTO } from "../../utils/statusOrcamento";

export default function OrcamentosPage() {
  const [busca, setBusca] = useState("");
  const [status, setStatus] = useState("");
  const [pagina, setPagina] = useState(0);
  const [novoAberto, setNovoAberto] = useState(false);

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

  const aoCriar = () => {
    setNovoAberto(false);
    setPagina(0);
    lista.recarregar();
    recarregarContagem();
  };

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
        action={<Button variant="primary" icon={Plus} onClick={() => setNovoAberto(true)}>Novo orçamento</Button>}
      />
    );
  } else {
    conteudo = (
      <div className={cn("transition-opacity", lista.carregando && "opacity-60")}>
        <OrcamentosTabela orcamentos={lista.conteudo} />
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
        actions={<Button variant="primary" icon={Plus} onClick={() => setNovoAberto(true)}>Novo orçamento</Button>}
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

      <OrcamentoFormModal open={novoAberto} onClose={() => setNovoAberto(false)} onSalvo={aoCriar} />
    </>
  );
}
