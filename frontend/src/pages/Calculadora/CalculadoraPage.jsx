import { useMemo } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Calculator, FilePlus2, RefreshCw, SolarPanel, TriangleAlert } from "lucide-react";
import QuantidadeInput from "../../components/calculadora/QuantidadeInput";
import ResultadoDimensionamento from "../../components/calculadora/ResultadoDimensionamento";
import Button from "../../components/ui/Button";
import Card, { CardHeader } from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import PageHeader from "../../components/ui/PageHeader";
import Select from "../../components/ui/Select";
import { PageLoader } from "../../components/ui/Spinner";
import { usePaineisAtivos } from "../../hooks/usePaineisAtivos";
import { calcularDimensionamento, validarQuantidade } from "../../utils/dimensionamento";
import { formatarMoeda, formatarWp } from "../../utils/formatadores";

function Dado({ rotulo, valor }) {
  return (
    <div className="flex justify-between gap-4 py-2 text-sm">
      <dt className="text-slate-500">{rotulo}</dt>
      <dd className="text-right font-medium text-slate-900 tabular-nums">{valor}</dd>
    </div>
  );
}

/**
 * Painel e quantidade ficam na URL (?painel=3&quantidade=9):
 * recarregar a página ou compartilhar o link mantém a simulação.
 */
export default function CalculadoraPage() {
  const { paineis, carregando, erro, recarregar } = usePaineisAtivos();
  const navigate = useNavigate();
  const [parametros, setParametros] = useSearchParams();
  const painelId = parametros.get("painel") ?? "";
  const quantidade = parametros.get("quantidade") ?? "";

  const alterar = (chave, valor) => {
    const novos = new URLSearchParams(parametros);
    if (valor) novos.set(chave, valor);
    else novos.delete(chave);
    setParametros(novos, { replace: true });
  };

  const painel = paineis.find((p) => String(p.id) === painelId) ?? null;
  const erroQuantidade = quantidade !== "" ? validarQuantidade(quantidade) : null;
  const resultado = useMemo(
    () => (painel ? calcularDimensionamento(quantidade, painel.potenciaWp) : null),
    [painel, quantidade]
  );
  const opcoes = useMemo(() => paineis.map((p) => ({ value: String(p.id), label: p.nome })), [paineis]);

  const cabecalho = (
    <PageHeader title="Calculadora solar" description="Dimensione um sistema fotovoltaico a partir dos painéis cadastrados." />
  );

  if (carregando) return <>{cabecalho}<Card><PageLoader texto="Carregando painéis…" /></Card></>;

  if (erro) {
    return (
      <>
        {cabecalho}
        <Card>
          <EmptyState
            icon={TriangleAlert}
            title="Não foi possível carregar os painéis"
            description={erro}
            action={<Button icon={RefreshCw} onClick={recarregar}>Tentar novamente</Button>}
          />
        </Card>
      </>
    );
  }

  if (paineis.length === 0) {
    return (
      <>
        {cabecalho}
        <Card>
          <EmptyState
            icon={Calculator}
            title="Nenhum painel ativo"
            description="A calculadora usa os painéis ativos. Cadastre ou ative um painel para começar."
            action={
              <Link to="/paineis" className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-900 px-4 text-sm font-medium text-white transition hover:bg-brand-950">
                <SolarPanel className="size-4" aria-hidden />
                Ir para Painéis solares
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
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <Card>
          <CardHeader title="Sistema" description="Escolha o painel e a quantidade." />
          <div className="space-y-5 p-5">
            <Select
              label="Painel"
              placeholder="Selecione um painel"
              options={opcoes}
              value={painel ? painelId : ""}
              onChange={(e) => alterar("painel", e.target.value)}
              hint={painelId && !painel ? "O painel escolhido antes não está mais ativo." : undefined}
            />
            <QuantidadeInput
              label="Quantidade de painéis"
              value={quantidade}
              onChange={(valor) => alterar("quantidade", valor)}
              error={erroQuantidade}
            />

            {painel && (
              <div className="rounded-xl border border-slate-200 px-4 py-2">
                <dl className="divide-y divide-slate-100">
                  <Dado rotulo="Fabricante" valor={painel.fabricante} />
                  <Dado rotulo="Potência do painel" valor={formatarWp(painel.potenciaWp)} />
                  <Dado rotulo="Preço unitário" valor={formatarMoeda(painel.preco)} />
                  {resultado && <Dado rotulo="Valor dos painéis" valor={formatarMoeda(Number(quantidade) * painel.preco)} />}
                </dl>
                <p className="pb-2 text-xs text-slate-400">Preços apenas informativos: não entram no cálculo de geração.</p>
              </div>
            )}
          </div>
        </Card>

        <ResultadoDimensionamento
          resultado={resultado}
          quantidade={Number(quantidade)}
          potenciaPainelWp={painel?.potenciaWp}
          acoes={
            resultado && (
              <Button
                variant="primary"
                size="lg"
                icon={FilePlus2}
                fullWidth
                onClick={() =>
                  navigate("/orcamentos", {
                    state: { novoOrcamento: { painelId: String(painel.id), quantidadePaineis: String(quantidade) } },
                  })
                }
              >
                Criar orçamento com este dimensionamento
              </Button>
            )
          }
        />
      </div>
    </>
  );
}
