import { createContext, useCallback, useMemo, useRef, useState } from "react";
import { CircleAlert, CircleCheck, Info, X } from "lucide-react";
import { cn } from "../utils/cn";

export const ToastContext = createContext(null);

const DURACAO_MS = 4500;
const MAXIMO = 4;

const ESTILOS = {
  success: { icone: CircleCheck, cor: "text-green-600" },
  error: { icone: CircleAlert, cor: "text-red-600" },
  info: { icone: Info, cor: "text-sky-600" },
};

/** Notificações de sucesso/erro. Use com o hook useToast(). */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const proximoId = useRef(1);

  const remover = useCallback((id) => {
    setToasts((atuais) => atuais.filter((t) => t.id !== id));
  }, []);

  const mostrar = useCallback(
    (tipo, mensagem, titulo) => {
      const id = proximoId.current++;
      setToasts((atuais) => [...atuais.slice(-(MAXIMO - 1)), { id, tipo, mensagem, titulo }]);
      setTimeout(() => remover(id), DURACAO_MS);
    },
    [remover]
  );

  const api = useMemo(
    () => ({
      success: (mensagem, titulo) => mostrar("success", mensagem, titulo),
      error: (mensagem, titulo) => mostrar("error", mensagem, titulo),
      info: (mensagem, titulo) => mostrar("info", mensagem, titulo),
    }),
    [mostrar]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] flex flex-col items-end gap-2 sm:inset-x-auto sm:right-6 sm:bottom-6"
      >
        {toasts.map((toast) => {
          const { icone: Icone, cor } = ESTILOS[toast.tipo];
          return (
            <div
              key={toast.id}
              role={toast.tipo === "error" ? "alert" : "status"}
              className="pointer-events-auto flex w-full items-start gap-3 rounded-xl border border-slate-200 bg-superficie p-4 shadow-lg motion-safe:animate-toast-in sm:w-96"
            >
              <Icone className={cn("mt-0.5 size-5 shrink-0", cor)} aria-hidden />
              <div className="min-w-0 flex-1 text-sm">
                {toast.titulo && <p className="font-medium text-slate-900">{toast.titulo}</p>}
                <p className="text-slate-600">{toast.mensagem}</p>
              </div>
              <button
                type="button"
                onClick={() => remover(toast.id)}
                aria-label="Fechar notificação"
                className="-m-1 rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
