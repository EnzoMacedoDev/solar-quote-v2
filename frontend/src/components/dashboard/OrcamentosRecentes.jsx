import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Card, { CardHeader } from "../ui/Card";
import { PageLoader } from "../ui/Spinner";
import StatusBadge from "../ui/StatusBadge";
import { formatarData, formatarKwp } from "../../utils/formatadores";

/** Os orçamentos criados mais recentemente. */
export default function OrcamentosRecentes({ orcamentos, carregando, erro }) {
  let conteudo;
  if (erro) conteudo = <p className="px-5 py-8 text-center text-sm text-red-600">{erro}</p>;
  else if (carregando && orcamentos.length === 0) conteudo = <PageLoader texto="Carregando…" />;
  else {
    conteudo = (
      <ul className="divide-y divide-slate-100">
        {orcamentos.map((o) => (
          <li key={o.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-3.5">
            <div className="min-w-0">
              <p className="truncate font-medium text-slate-900">{o.clienteNome}</p>
              <p className="text-xs text-slate-500">
                {o.codigo} · {formatarData(o.criadoEm)} · {formatarKwp(o.potenciaKwp)}
              </p>
            </div>
            <StatusBadge status={o.status} />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader
        title="Orçamentos recentes"
        description="Os 5 últimos criados"
        actions={
          <Link to="/orcamentos" className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:text-brand-900">
            Ver todos <ArrowRight className="size-4" aria-hidden />
          </Link>
        }
      />
      {conteudo}
    </Card>
  );
}
