import { useApiStatus } from "../../hooks/useApiStatus";
import { cn } from "../../utils/cn";

const ESTADOS = {
  verificando: { texto: "Verificando conexão", ponto: "bg-slate-300 animate-pulse", caixa: "text-slate-500" },
  online: { texto: "Sistema online", ponto: "bg-green-500", caixa: "text-slate-600" },
  "banco-indisponivel": { texto: "Banco indisponível", ponto: "bg-red-500", caixa: "text-red-700 bg-red-50" },
  offline: { texto: "Servidor offline", ponto: "bg-red-500", caixa: "text-red-700 bg-red-50" },
};

/** Indicador de conexão com API e banco. Clique para verificar de novo. */
export default function ApiStatusIndicator() {
  const { estado, verificar } = useApiStatus({ intervaloMs: 60_000 });
  const config = ESTADOS[estado];

  return (
    <button
      type="button"
      onClick={verificar}
      title="Clique para verificar a conexão novamente"
      className={cn(
        "flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition hover:bg-slate-100",
        config.caixa
      )}
    >
      <span className={cn("size-2 rounded-full", config.ponto)} aria-hidden />
      <span className={estado === "online" ? "hidden sm:inline" : undefined}>{config.texto}</span>
      {estado === "online" && <span className="sr-only sm:hidden">{config.texto}</span>}
    </button>
  );
}
