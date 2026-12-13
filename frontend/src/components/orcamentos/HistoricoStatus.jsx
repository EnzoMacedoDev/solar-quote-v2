import { STATUS_ORCAMENTO } from "../../utils/statusOrcamento";
import { formatarDataHora } from "../../utils/formatadores";
import { cn } from "../../utils/cn";

const CORES_PONTO = {
  neutral: "bg-slate-400",
  info: "bg-sky-500",
  violet: "bg-violet-500",
  success: "bg-green-600",
  danger: "bg-red-600",
};

/** Linha do tempo das mudanças de status (mais antiga primeiro). */
export default function HistoricoStatus({ registros }) {
  return (
    <ol className="relative space-y-4 border-l border-slate-200 pl-5">
      {registros.map((r) => {
        const novo = STATUS_ORCAMENTO[r.statusNovo];
        return (
          <li key={r.id} className="relative">
            <span className={cn("absolute top-1.5 -left-[25px] size-2.5 rounded-full ring-4 ring-white", CORES_PONTO[novo?.tom])} aria-hidden />
            <p className="text-sm text-slate-800">
              {r.statusAnterior ? (
                <>
                  <span className="text-slate-500">{STATUS_ORCAMENTO[r.statusAnterior]?.rotulo}</span>
                  {" → "}
                  <span className="font-medium">{novo?.rotulo}</span>
                </>
              ) : (
                <>Orçamento criado como <span className="font-medium">{novo?.rotulo}</span></>
              )}
            </p>
            <p className="text-xs text-slate-500">
              {formatarDataHora(r.alteradoEm)} · {r.usuarioNome}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
