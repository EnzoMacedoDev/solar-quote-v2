import { useCallback, useEffect, useState } from "react";
import { verificarSaude } from "../services/healthService";

/**
 * Situação da conexão com o backend.
 * estado: "verificando" | "online" | "banco-indisponivel" | "offline"
 * intervaloMs: se informado, verifica de novo periodicamente.
 */
export function useApiStatus({ intervaloMs } = {}) {
  const [estado, setEstado] = useState("verificando");
  const [detalhes, setDetalhes] = useState(null);

  const verificar = useCallback(async () => {
    setEstado((atual) => (atual === "online" ? atual : "verificando"));
    try {
      const saude = await verificarSaude();
      setDetalhes(saude);
      setEstado(saude.banco === "CONECTADO" ? "online" : "banco-indisponivel");
    } catch (erro) {
      setDetalhes({ mensagem: erro.mensagem });
      setEstado("offline");
    }
  }, []);

  useEffect(() => {
    verificar();
    if (!intervaloMs) return undefined;
    const timer = setInterval(verificar, intervaloMs);
    return () => clearInterval(timer);
  }, [verificar, intervaloMs]);

  return { estado, detalhes, verificar };
}
