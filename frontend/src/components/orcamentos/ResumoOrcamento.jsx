import { SolarPanel } from "lucide-react";
import { formatarKwh, formatarKwp, formatarMoeda, formatarNumero } from "../../utils/formatadores";
import { lerDecimal } from "../../utils/numeros";

function Linha({ rotulo, valor }) {
  return (
    <div className="flex justify-between gap-3 py-1.5 text-sm">
      <dt className="text-slate-500">{rotulo}</dt>
      <dd className="text-right font-medium text-slate-900 tabular-nums">{valor}</dd>
    </div>
  );
}

const moedaOuTraco = (texto) => {
  const valor = lerDecimal(texto);
  return valor === null || Number.isNaN(valor) ? "—" : formatarMoeda(valor);
};

/** Resumo lateral do orçamento, atualizado enquanto o formulário é preenchido. */
export default function ResumoOrcamento({ formulario, painel, dimensionamento }) {
  const total = lerDecimal(formulario.valorTotal);
  const quantidadeItens = formulario.itens.length;

  return (
    <div className="space-y-4">
      <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">Resumo</p>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-2 flex items-center gap-2.5 border-b border-slate-100 pb-3">
          <span className="flex size-8 items-center justify-center rounded-lg bg-sol-100 text-sol-700">
            <SolarPanel className="size-4" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="text-xs text-slate-500">Painel</p>
            <p className="truncate text-sm font-medium text-slate-900">{painel?.nome ?? "Nenhum painel selecionado"}</p>
          </div>
        </div>
        <dl>
          <Linha rotulo="Quantidade" valor={dimensionamento ? `${formatarNumero(formulario.quantidadePaineis)} painéis` : "—"} />
          <Linha rotulo="Potência" valor={dimensionamento ? formatarKwp(dimensionamento.potenciaKwp) : "—"} />
          <Linha rotulo="Geração mensal" valor={dimensionamento ? formatarKwh(dimensionamento.geracaoMensalKwh) : "—"} />
          <Linha rotulo="Itens adicionais" valor={quantidadeItens} />
        </dl>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <dl>
          <Linha rotulo="Entrada" valor={moedaOuTraco(formulario.valorEntrada)} />
          <Linha rotulo="Na instalação" valor={moedaOuTraco(formulario.valorInstalacao)} />
          {formulario.valorSemDesconto?.trim() && <Linha rotulo="De (sem desconto)" valor={moedaOuTraco(formulario.valorSemDesconto)} />}
        </dl>
      </div>

      <div className="rounded-xl bg-brand-950 p-5 text-white">
        <p className="text-sm text-brand-200">Valor total</p>
        <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">
          {total === null || Number.isNaN(total) ? "R$ —" : formatarMoeda(total)}
        </p>
      </div>
    </div>
  );
}
