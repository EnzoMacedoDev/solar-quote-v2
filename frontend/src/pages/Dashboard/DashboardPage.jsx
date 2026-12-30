import { Link } from "react-router-dom";
import { Calculator, FileText, Plus, RefreshCw, TriangleAlert } from "lucide-react";
import AndamentoComercial from "../../components/dashboard/AndamentoComercial";
import IndicadorStatus from "../../components/dashboard/IndicadorStatus";
import OrcamentosRecentes from "../../components/dashboard/OrcamentosRecentes";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import PageHeader from "../../components/ui/PageHeader";
import { useAuth } from "../../hooks/useAuth";
import { useContagemOrcamentos, useOrcamentos } from "../../hooks/useOrcamentos";
import { ORDEM_STATUS, STATUS_ORCAMENTO } from "../../utils/statusOrcamento";

const linkSecundario =
  "inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-superficie px-4 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50";
const linkPrimario =
  "inline-flex h-10 items-center gap-2 rounded-lg bg-acao px-4 text-sm font-medium text-white shadow-sm transition hover:bg-acao-forte";

/** Visão geral: quantidade de orçamentos por status e os mais recentes (dados reais da API). */
export default function DashboardPage() {
  const { usuario } = useAuth();
  const { contagem, erro, recarregar } = useContagemOrcamentos();
  const recentes = useOrcamentos({ tamanho: 5 });
  const primeiroNome = usuario?.nome?.split(" ")[0];

  const acoes = (
    <>
      <Link to="/calculadora" className={linkSecundario}>
        <Calculator className="size-4" aria-hidden />
        Calculadora
      </Link>
      <Link to="/orcamentos" state={{ novoOrcamento: {} }} className={linkPrimario}>
        <Plus className="size-4" aria-hidden />
        Novo orçamento
      </Link>
    </>
  );

  const cabecalho = (
    <PageHeader
      title={primeiroNome ? `Olá, ${primeiroNome}` : "Dashboard"}
      description="Acompanhe a quantidade e o andamento comercial dos orçamentos."
      actions={acoes}
    />
  );

  if (erro) {
    return (
      <>
        {cabecalho}
        <Card>
          <EmptyState
            icon={TriangleAlert}
            title="Não foi possível carregar os indicadores"
            description={erro}
            action={<Button icon={RefreshCw} onClick={() => { recarregar(); recentes.recarregar(); }}>Tentar novamente</Button>}
          />
        </Card>
      </>
    );
  }

  if (contagem && contagem.total === 0) {
    return (
      <>
        {cabecalho}
        <Card>
          <EmptyState
            icon={FileText}
            title="Nenhum orçamento ainda"
            description="Os indicadores por status e os orçamentos recentes aparecem aqui assim que o primeiro orçamento for criado."
            action={
              <Link to="/orcamentos" state={{ novoOrcamento: {} }} className={linkPrimario}>
                <Plus className="size-4" aria-hidden />
                Criar primeiro orçamento
              </Link>
            }
          />
        </Card>
      </>
    );
  }

  return (
    <>
      {cabecalho}
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
          <IndicadorStatus rotulo="Total de orçamentos" valor={contagem?.total} icon={FileText} tom="brand" para="/orcamentos" destaque />
          {ORDEM_STATUS.map((status) => (
            <IndicadorStatus
              key={status}
              rotulo={STATUS_ORCAMENTO[status].rotulo}
              valor={contagem?.porStatus?.[status]}
              icon={STATUS_ORCAMENTO[status].icone}
              tom={STATUS_ORCAMENTO[status].tom}
              para={`/orcamentos?status=${status}`}
            />
          ))}
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <OrcamentosRecentes orcamentos={recentes.conteudo} carregando={recentes.carregando} erro={recentes.erro} />
          <AndamentoComercial contagem={contagem} />
        </div>
      </div>
    </>
  );
}
