import { useCallback, useEffect, useState } from "react";
import { listarPaineisAtivos } from "../services/painelService";

/** Painéis que podem ser escolhidos (calculadora e orçamentos). */
export function usePaineisAtivos() {
  const [paineis, setPaineis] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      setPaineis(await listarPaineisAtivos());
    } catch (e) {
      setErro(e.mensagem);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  return { paineis, carregando, erro, recarregar: carregar };
}
