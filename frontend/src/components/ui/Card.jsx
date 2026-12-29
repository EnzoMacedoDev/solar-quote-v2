import { cn } from "../../utils/cn";

export default function Card({ className, children, ...props }) {
  return (
    <div className={cn("rounded-xl border border-slate-200 bg-superficie", className)} {...props}>
      {children}
    </div>
  );
}

/** Cabeçalho opcional de card com título, descrição e ações. */
export function CardHeader({ title, description, actions, className }) {
  return (
    <div className={cn("flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-5 py-4", className)}>
      <div>
        <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
        {description && <p className="mt-0.5 text-sm text-slate-500">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
