import { cn } from "../../utils/cn";

/** Rótulo + campo + mensagem de ajuda/erro. Usado por Input e Select. */
export default function FormField({ id, label, required, hint, error, className, children }) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-slate-700">
          {label}
          {required && <span className="ml-0.5 text-red-600" aria-hidden>*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p id={`${id}-erro`} className="text-xs text-red-600">{error}</p>
      ) : (
        hint && <p id={`${id}-ajuda`} className="text-xs text-slate-500">{hint}</p>
      )}
    </div>
  );
}

/** Classes compartilhadas entre input e select. */
export function classesCampo(erro) {
  return cn(
    "h-10 w-full rounded-lg border bg-superficie text-sm text-slate-800 transition outline-none",
    "placeholder:text-slate-400 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500",
    erro
      ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-500/15"
      : "border-slate-200 hover:border-slate-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
  );
}

export function descricaoCampo(id, erro, ajuda) {
  if (erro) return `${id}-erro`;
  if (ajuda) return `${id}-ajuda`;
  return undefined;
}
