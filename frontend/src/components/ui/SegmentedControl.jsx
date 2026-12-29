import { cn } from "../../utils/cn";

/**
 * Grupo de opções exclusivas (ex.: Todos / Ativos / Inativos).
 * options: [{ value, label, count? }]
 */
export default function SegmentedControl({ options, value, onChange, label, className }) {
  return (
    <div role="radiogroup" aria-label={label} className={cn("inline-flex rounded-lg bg-slate-100 p-1", className)}>
      {options.map((opcao) => {
        const selecionado = opcao.value === value;
        return (
          <button
            key={opcao.value}
            type="button"
            role="radio"
            aria-checked={selecionado}
            onClick={() => onChange(opcao.value)}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap transition",
              "focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:outline-none",
              selecionado ? "bg-superficie text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
            )}
          >
            {opcao.label}
          </button>
        );
      })}
    </div>
  );
}
