import Card, { CardHeader } from "../ui/Card";
import { ORDEM_STATUS, STATUS_ORCAMENTO } from "../../utils/statusOrcamento";
import { cn } from "../../utils/cn";

const CORES_BARRA = {
  neutral: "bg-slate-400",
  info: "bg-sky-500",
  violet: "bg-violet-500",
  success: "bg-green-600",
  danger: "bg-red-500",
};

/** Proporção de orçamentos em cada status (quantidade e %). */
export default function AndamentoComercial({ contagem }) {
  const total = contagem?.total ?? 0;

  return (
    <Card>
      <CardHeader title="Andamento comercial" description="Distribuição dos orçamentos por status" />
      <ul className="space-y-4 p-5">
        {ORDEM_STATUS.map((status) => {
          const { rotulo, tom } = STATUS_ORCAMENTO[status];
          const quantidade = contagem?.porStatus?.[status] ?? 0;
          const percentual = total > 0 ? Math.round((quantidade / total) * 100) : 0;
          return (
            <li key={status}>
              <div className="mb-1.5 flex justify-between text-sm">
                <span className="text-slate-700">{rotulo}</span>
                <span className="text-slate-500 tabular-nums">
                  <span className="font-medium text-slate-900">{quantidade}</span> · {percentual}%
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100" role="presentation">
                <div className={cn("h-full rounded-full transition-all", CORES_BARRA[tom])} style={{ width: `${percentual}%` }} />
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
