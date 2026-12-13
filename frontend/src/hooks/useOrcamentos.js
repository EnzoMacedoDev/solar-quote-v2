import { useCallback, useEffect, useRef, useState } from "react";
import { contarOrcamentos, listarOrcamentos } from "../services/orcamentoService";

const PAGINA_VAZIA = { conteudo: [], pagina: 0, tamanho: 20, totalElementos: 0, totalPaginas: 0 };

/** Página de orçamentos com filtros. Só vale a resposta da busca mais recente. */
export function useOrcamentos({ busca = "", status = "", pagina = 0, tamanho = 20 }) {
  const [dados, setDados] = useState(PAGINA_VAZIA);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const ultima = useRef(0);

  const carregar = useCallback(async () => {
    const id = ++ultima.current;
    setCarregando(true);
    setErro(null);
    try {
      const resposta = await listarOrcamentos({ busca, status, pagina, tamanho });
      if (id === ultima.current) setDados(resposta);
    } catch (e) {
      if (id === ultima.current) setErro(e.mensagem);
    } finally {
      if (id === ultima.current) setCarregando(false);
    }
  }, [busca, status, pagina, tamanho]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  return { ...dados, carregando, erro, recarregar: carregar };
}

/** Quantidade de orçamentos por status (contadores e dashboard). */
export function useContagemOrcamentos() {
  const [contagem, setContagem] = useState(null);
  const [erro, setErro] = useState(null);

  const carregar = useCallback(async () => {
    try {
      setContagem(await contarOrcamentos());
      setErro(null);
    } catch (e) {
      setErro(e.mensagem);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  return { contagem, erro, recarregar: carregar };
}
