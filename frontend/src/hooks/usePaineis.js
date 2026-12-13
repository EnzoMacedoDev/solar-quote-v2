import { useCallback, useEffect, useRef, useState } from "react";
import { listarPaineis } from "../services/painelService";

/**
 * Lista de painéis com filtros. Ignora respostas antigas quando
 * o usuário digita rápido (só vale a resposta da última busca).
 */
export function usePaineis({ busca, situacao }) {
  const [paineis, setPaineis] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const ultimaRequisicao = useRef(0);

  const carregar = useCallback(async () => {
    const id = ++ultimaRequisicao.current;
    setCarregando(true);
    setErro(null);
    try {
      const dados = await listarPaineis({ busca, situacao });
      if (id === ultimaRequisicao.current) setPaineis(dados);
    } catch (e) {
      if (id === ultimaRequisicao.current) setErro(e.mensagem);
    } finally {
      if (id === ultimaRequisicao.current) setCarregando(false);
    }
  }, [busca, situacao]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  /** Atualiza um painel na lista sem recarregar tudo. */
  const substituir = useCallback((painel) => {
    setPaineis((atual) => atual.map((p) => (p.id === painel.id ? painel : p)));
  }, []);

  return { paineis, carregando, erro, recarregar: carregar, substituir };
}
