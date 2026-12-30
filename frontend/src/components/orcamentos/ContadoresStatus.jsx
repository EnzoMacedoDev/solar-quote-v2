import { FileText } from "lucide-react";
import { cn } from "../../utils/cn";
import { ORDEM_STATUS, STATUS_ORCAMENTO } from "../../utils/statusOrcamento";

const CORES_ICONE = {
  brand: "text-brand-700 bg-brand-50",
  neutral: "text-slate-600 bg-slate-100",
  info: "text-sky-700 bg-sky-50",
  violet: "text-violet-700 bg-violet-50",
  success: "text-green-700 bg-green-50",
  danger: "text-red-700 bg-red-50",
};

/**
 * Contadores por status que também funcionam como filtro.
 * selecionado: "" (todos) ou a chave do status.
 */
export default function ContadoresStatus({ contagem, selecionado, onSelecionar }) {
  const opcoes = [
    { chave: "", rotulo: "Todos", icone: FileText, tom: "brand", valor: contagem?.total },
    ...ORDEM_STATUS.map((chave) => ({
      chave,
      rotulo: STATUS_ORCAMENTO[chave].rotulo,
      icone: STATUS_ORCAMENTO[chave].icone,
      tom: STATUS_ORCAMENTO[chave].tom,
      valor: contagem?.porStatus?.[chave],
    })),
  ];

  return (
    <div role="radiogroup" aria-label="Filtrar por status" className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
      {opcoes.map(({ chave, rotulo, icone: Icone, tom, valor }) => {
        const ativo = selecionado === chave;
        return (
          <button
            key={chave || "todos"}
            type="button"
            role="radio"
            aria-checked={ativo}
            onClick={() => onSelecionar(ativo ? "" : chave)}
            className={cn(
              "flex items-center gap-3 rounded-xl border bg-superficie p-3.5 text-left transition",
              "focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:outline-none",
              chave === "" && "col-span-2 sm:col-span-1",
              ativo ? "border-brand-600 ring-1 ring-brand-600" : "border-slate-200 hover:border-slate-300"
            )}
          >
            <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg", CORES_ICONE[tom])}>
              <Icone className="size-[18px]" aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block text-xl leading-tight font-semibold text-slate-900 tabular-nums">
                {valor ?? <span className="inline-block h-5 w-6 animate-pulse rounded bg-slate-100" />}
              </span>
              <span className="block text-xs leading-tight text-slate-500">{rotulo}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
