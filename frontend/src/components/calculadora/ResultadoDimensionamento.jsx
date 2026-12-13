import { Gauge, Sun, Zap } from "lucide-react";
import { FATOR_GERACAO } from "../../utils/dimensionamento";
import { formatarKwh, formatarKwp, formatarNumero, formatarWp } from "../../utils/formatadores";
import Card, { CardHeader } from "../ui/Card";

function Indicador({ icon: Icone, rotulo, valor, detalhe }) {
  return (
    <div className="rounded-xl border border-slate-200 p-4">
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Icone className="size-4 text-brand-600" aria-hidden />
        {rotulo}
      </div>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">{valor}</p>
      <p className="mt-0.5 text-xs text-slate-400">{detalhe}</p>
    </div>
  );
}

/**
 * Resultados do dimensionamento.
 * resultado = { potenciaTotalWp, potenciaKwp, geracaoMensalKwh } ou null (dados incompletos)
 */
export default function ResultadoDimensionamento({ resultado, quantidade, potenciaPainelWp, acoes }) {
  const r = resultado;

  return (
    <Card>
      <CardHeader title="Dimensionamento" description="Atualizado automaticamente conforme você altera os dados." />
      <div className="space-y-4 p-5" aria-live="polite">
        <div className="rounded-xl bg-brand-950 p-5 text-white sm:p-6">
          <div className="flex items-center justify-between">
            <p className="text-sm text-brand-200">Geração mensal estimada</p>
            <Sun className="size-5 text-sol-400" aria-hidden />
          </div>
          <p className="mt-2 text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl">
            {r ? formatarNumero(r.geracaoMensalKwh, 2) : "—"}
            <span className="ml-2 text-xl font-medium text-brand-200">kWh</span>
          </p>
          <p className="mt-1 text-sm text-brand-300">por mês · fator de geração {FATOR_GERACAO}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Indicador icon={Zap} rotulo="Potência total" valor={r ? formatarWp(r.potenciaTotalWp) : "—"} detalhe="quantidade × potência do painel" />
          <Indicador icon={Gauge} rotulo="Potência do sistema" valor={r ? formatarKwp(r.potenciaKwp) : "—"} detalhe="potência total ÷ 1000" />
        </div>

        <div className="rounded-xl bg-slate-50 p-4 text-sm">
          <p className="mb-2 font-medium text-slate-700">Como foi calculado</p>
          {r ? (
            <ol className="space-y-1 text-slate-600 tabular-nums">
              <li>{formatarNumero(quantidade)} × {formatarWp(potenciaPainelWp)} = <strong className="font-medium text-slate-900">{formatarWp(r.potenciaTotalWp)}</strong></li>
              <li>{formatarNumero(r.potenciaTotalWp)} ÷ 1000 = <strong className="font-medium text-slate-900">{formatarKwp(r.potenciaKwp)}</strong></li>
              <li>{formatarNumero(r.potenciaKwp, 3)} × {FATOR_GERACAO} = <strong className="font-medium text-slate-900">{formatarKwh(r.geracaoMensalKwh)}</strong></li>
            </ol>
          ) : (
            <p className="text-slate-500">Escolha um painel e informe a quantidade para ver o dimensionamento.</p>
          )}
        </div>

        {acoes}
      </div>
    </Card>
  );
}
