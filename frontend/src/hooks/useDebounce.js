import { useEffect, useState } from "react";

/** Devolve o valor só depois que ele parar de mudar por `atraso` ms (ex.: campo de busca). */
export function useDebounce(valor, atraso = 300) {
  const [atrasado, setAtrasado] = useState(valor);

  useEffect(() => {
    const timer = setTimeout(() => setAtrasado(valor), atraso);
    return () => clearTimeout(timer);
  }, [valor, atraso]);

  return atrasado;
}
