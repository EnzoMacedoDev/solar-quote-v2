import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { cn } from "../../utils/cn";

const TONS_ICONE = {
  brand: "bg-brand-50 text-brand-700",
  neutral: "bg-slate-100 text-slate-600",
  info: "bg-sky-50 text-sky-700",
  violet: "bg-violet-50 text-violet-700",
  success: "bg-green-50 text-green-700",
  danger: "bg-red-50 text-red-700",
};

/** Card de quantidade que leva à lista de orçamentos já filtrada. */
export default function IndicadorStatus({ rotulo, valor, icon: Icone, tom, para, destaque = false }) {
  return (
    <Link
      to={para}
      className={cn(
        "group flex flex-col rounded-xl border bg-superficie p-5 transition",
        "hover:border-slate-300 hover:shadow-sm focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:outline-none",
        destaque ? "col-span-2 border-brand-200 md:col-span-1" : "border-slate-200"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span className={cn("flex size-10 items-center justify-center rounded-lg", TONS_ICONE[tom])}>
          <Icone className="size-5" aria-hidden />
        </span>
        <ArrowUpRight className="size-4 text-slate-300 transition group-hover:text-slate-500" aria-hidden />
      </div>
      <div className="mt-4">
        {valor === undefined ? (
          <div className="h-9 w-12 animate-pulse rounded-md bg-slate-100" />
        ) : (
          <p className="text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">{valor}</p>
        )}
        <p className="mt-0.5 text-sm text-slate-500">{rotulo}</p>
      </div>
    </Link>
  );
}
