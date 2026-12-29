import { cn } from "../../utils/cn";

const TONS_ICONE = {
  neutral: "bg-slate-100 text-slate-600",
  brand: "bg-brand-50 text-brand-700",
  sol: "bg-sol-100 text-sol-700",
  info: "bg-sky-50 text-sky-700",
  violet: "bg-violet-50 text-violet-700",
  success: "bg-green-50 text-green-700",
  danger: "bg-red-50 text-red-700",
};

/** Card de indicador (dashboard e contadores). value undefined + loading → esqueleto. */
export default function StatCard({ label, value, icon: Icone, tone = "neutral", helper, loading = false }) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-superficie p-5">
      <div className="min-w-0">
        <p className="text-sm text-slate-500">{label}</p>
        {loading ? (
          <div className="mt-2 h-8 w-16 animate-pulse rounded-md bg-slate-100" />
        ) : (
          <p className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">{value}</p>
        )}
        {helper && <p className="mt-1 text-xs text-slate-400">{helper}</p>}
      </div>
      {Icone && (
        <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-lg", TONS_ICONE[tone])}>
          <Icone className="size-5" aria-hidden />
        </span>
      )}
    </div>
  );
}
