import { cn } from "../../utils/cn";

export const TONS = {
  neutral: "bg-slate-100 text-slate-700 ring-slate-200",
  brand: "bg-brand-50 text-brand-800 ring-brand-200",
  sol: "bg-sol-50 text-sol-700 ring-sol-200",
  info: "bg-sky-50 text-sky-800 ring-sky-200",
  violet: "bg-violet-50 text-violet-800 ring-violet-200",
  success: "bg-green-50 text-green-800 ring-green-200",
  danger: "bg-red-50 text-red-800 ring-red-200",
};

/** Etiqueta pequena (status, ativo/inativo...). */
export default function Badge({ tone = "neutral", icon: Icone, className, children }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset",
        TONS[tone],
        className
      )}
    >
      {Icone && <Icone className="size-3.5" aria-hidden />}
      {children}
    </span>
  );
}
