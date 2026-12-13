import { cn } from "../../utils/cn";

/** Estado vazio: ícone, título, explicação e ação opcional. */
export default function EmptyState({ icon: Icone, title, description, action, className }) {
  return (
    <div className={cn("flex flex-col items-center px-6 py-14 text-center", className)}>
      {Icone && (
        <span className="mb-4 flex size-12 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
          <Icone className="size-6" aria-hidden />
        </span>
      )}
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
