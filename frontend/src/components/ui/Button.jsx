import { LoaderCircle } from "lucide-react";
import { cn } from "../../utils/cn";

const VARIANTES = {
  primary: "bg-acao text-white hover:bg-acao-forte shadow-sm",
  secondary: "border border-slate-200 bg-superficie text-slate-700 hover:border-slate-300 hover:bg-slate-50",
  ghost: "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
  danger: "bg-red-600 text-white hover:bg-red-700 shadow-sm",
  "danger-ghost": "text-red-600 hover:bg-red-50 hover:text-red-700",
};

const TAMANHOS = {
  sm: "h-8 gap-1.5 px-3 text-sm",
  md: "h-10 gap-2 px-4 text-sm",
  lg: "h-11 gap-2 px-5 text-base",
};

const TAMANHOS_ICONE = { sm: "size-8", md: "size-10", lg: "size-11" };

/**
 * Botão padrão do sistema.
 * - variant: primary | secondary | ghost | danger | danger-ghost
 * - icon / iconRight: componente do Lucide (ex.: icon={Plus})
 * - loading: mostra o spinner e bloqueia cliques
 * - Sem texto (só ícone): informe aria-label
 */
export default function Button({
  variant = "secondary",
  size = "md",
  icon: Icone,
  iconRight: IconeDireita,
  loading = false,
  fullWidth = false,
  disabled,
  type = "button",
  className,
  children,
  ...props
}) {
  const somenteIcone = !children;

  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-lg font-medium whitespace-nowrap transition-colors",
        "focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-superficie focus-visible:outline-none",
        "disabled:cursor-not-allowed disabled:opacity-60",
        VARIANTES[variant],
        somenteIcone ? TAMANHOS_ICONE[size] : TAMANHOS[size],
        fullWidth && "w-full",
        className
      )}
      {...props}
    >
      {loading ? (
        <LoaderCircle className="size-4 animate-spin" aria-hidden />
      ) : (
        Icone && <Icone className="size-4" aria-hidden />
      )}
      {children}
      {IconeDireita && !loading && <IconeDireita className="size-4" aria-hidden />}
    </button>
  );
}
