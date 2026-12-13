import { ChevronLeft, ChevronRight } from "lucide-react";
import Button from "./Button";

/** pagina começa em 0 (igual à API). */
export default function Pagination({ pagina, tamanho, totalElementos, totalPaginas, onChange }) {
  if (totalPaginas <= 1) return null;
  const inicio = pagina * tamanho + 1;
  const fim = Math.min((pagina + 1) * tamanho, totalElementos);

  return (
    <nav aria-label="Paginação" className="flex items-center justify-between gap-3 border-t border-slate-100 px-5 py-3">
      <p className="text-sm text-slate-500 tabular-nums">
        {inicio}–{fim} de {totalElementos}
      </p>
      <div className="flex items-center gap-2">
        <Button size="sm" icon={ChevronLeft} onClick={() => onChange(pagina - 1)} disabled={pagina === 0}>Anterior</Button>
        <span className="text-sm text-slate-500 tabular-nums">{pagina + 1} / {totalPaginas}</span>
        <Button size="sm" iconRight={ChevronRight} onClick={() => onChange(pagina + 1)} disabled={pagina >= totalPaginas - 1}>Próxima</Button>
      </div>
    </nav>
  );
}
