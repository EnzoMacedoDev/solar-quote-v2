import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "../../utils/cn";

const LARGURAS = {
  sm: "sm:max-w-md",
  md: "sm:max-w-lg",
  lg: "sm:max-w-2xl",
  xl: "sm:max-w-5xl",
  full: "sm:max-w-7xl",
};

const SELETOR_FOCAVEL =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Janela modal acessível.
 * - Fecha com ESC, clique fora ou no X (exceto quando preventClose=true, ex.: salvando)
 * - Mantém o foco dentro do modal e devolve o foco ao fechar
 * - No celular abre de baixo para cima ocupando a largura toda
 * - padded=false remove o espaçamento interno (para layouts em colunas)
 */
export default function Modal({
  open,
  onClose,
  title,
  description,
  icon: Icone,
  size = "md",
  footer,
  preventClose = false,
  padded = true,
  bodyClassName,
  children,
}) {
  const painelRef = useRef(null);
  const tituloId = useId();
  const descricaoId = useId();

  useEffect(() => {
    if (!open) return;

    const focoAnterior = document.activeElement;
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const primeiro = painelRef.current?.querySelector("[data-autofocus]") ||
      painelRef.current?.querySelector(SELETOR_FOCAVEL);
    primeiro?.focus();

    return () => {
      document.body.style.overflow = overflowAnterior;
      focoAnterior?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  const fechar = () => {
    if (!preventClose) onClose?.();
  };

  const aoTeclar = (evento) => {
    if (evento.key === "Escape") {
      evento.stopPropagation();
      fechar();
      return;
    }
    if (evento.key !== "Tab") return;

    const focaveis = [...painelRef.current.querySelectorAll(SELETOR_FOCAVEL)];
    if (focaveis.length === 0) return;
    const primeiro = focaveis[0];
    const ultimo = focaveis[focaveis.length - 1];

    if (evento.shiftKey && document.activeElement === primeiro) {
      evento.preventDefault();
      ultimo.focus();
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
      evento.preventDefault();
      primeiro.focus();
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4" onKeyDown={aoTeclar}>
      <div className="absolute inset-0 bg-slate-950/50 motion-safe:animate-fade-in" onClick={fechar} aria-hidden />

      <div
        ref={painelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
        aria-describedby={description ? descricaoId : undefined}
        className={cn(
          "relative flex max-h-[95dvh] w-full flex-col overflow-hidden rounded-t-2xl bg-superficie shadow-xl",
          "motion-safe:animate-modal-in sm:max-h-[90dvh] sm:rounded-2xl",
          LARGURAS[size]
        )}
      >
        <header className="flex items-start gap-3 border-b border-slate-100 px-6 py-4">
          {Icone && (
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
              <Icone className="size-5" aria-hidden />
            </span>
          )}
          <div className="min-w-0 flex-1">
            <h2 id={tituloId} className="text-base font-semibold text-slate-900">{title}</h2>
            {description && <p id={descricaoId} className="mt-0.5 text-sm text-slate-500">{description}</p>}
          </div>
          <button
            type="button"
            onClick={fechar}
            disabled={preventClose}
            aria-label="Fechar"
            className="-mr-2 flex size-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X className="size-5" aria-hidden />
          </button>
        </header>

        <div className={cn("flex-1 overflow-y-auto", padded && "px-6 py-5", bodyClassName)}>{children}</div>

        {footer && (
          <footer className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50 px-6 py-4 sm:flex-row sm:justify-end">
            {footer}
          </footer>
        )}
      </div>
    </div>,
    document.body
  );
}
