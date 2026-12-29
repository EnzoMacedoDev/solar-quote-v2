import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import Input from "../ui/Input";
import { cn } from "../../utils/cn";
import { buscarCidades, carregarMunicipios } from "../../utils/cidades";

/**
 * Local da instalação com sugestões de municípios do IBGE ("Goiânia - GO").
 * As sugestões ignoram acento e mostram Goiás primeiro. O texto continua livre:
 * dá para digitar algo que não está na lista (ex.: "Zona rural - Bela Vista de Goiás - GO").
 */
export default function CidadeInput({ value, onChange, error, ...props }) {
  const listaId = useId();
  const inputRef = useRef(null);
  const caixaRef = useRef(null);
  const [indice, setIndice] = useState(null);
  const [aberto, setAberto] = useState(false);
  const [ativo, setAtivo] = useState(-1);
  const [topo, setTopo] = useState(0);

  useEffect(() => {
    let vivo = true;
    carregarMunicipios()
      .then((lista) => vivo && setIndice(lista))
      .catch(() => vivo && setIndice([])); // sem a lista, o campo continua funcionando como texto livre
    return () => {
      vivo = false;
    };
  }, []);

  const sugestoes = useMemo(() => (indice ? buscarCidades(indice, value) : []), [indice, value]);
  const jaEscolhida = sugestoes.includes(value.trim());
  const mostrar = aberto && sugestoes.length > 0 && !jaEscolhida;

  // A lista fica logo abaixo da caixa de texto (acima da mensagem de ajuda/erro).
  useLayoutEffect(() => {
    if (mostrar && inputRef.current && caixaRef.current) {
      setTopo(inputRef.current.getBoundingClientRect().bottom - caixaRef.current.getBoundingClientRect().top + 4);
    }
  }, [mostrar, error]);

  const escolher = (rotulo) => {
    onChange(rotulo);
    setAberto(false);
    setAtivo(-1);
  };

  const aoTeclar = (evento) => {
    if (evento.key === "ArrowDown") {
      evento.preventDefault();
      setAberto(true);
      setAtivo((i) => Math.min(i + 1, sugestoes.length - 1));
    } else if (evento.key === "ArrowUp") {
      evento.preventDefault();
      setAtivo((i) => Math.max(i - 1, 0));
    } else if (evento.key === "Enter" && mostrar && ativo >= 0) {
      evento.preventDefault(); // escolhe a cidade em vez de enviar o formulário
      escolher(sugestoes[ativo]);
    } else if (evento.key === "Escape" && mostrar) {
      evento.stopPropagation(); // fecha só a lista, não o formulário
      setAberto(false);
    } else if (evento.key === "Tab") {
      setAberto(false);
    }
  };

  const idOpcao = (i) => `${listaId}-opcao-${i}`;

  return (
    <div ref={caixaRef} className="relative">
      <Input
        ref={inputRef}
        label="Local da instalação"
        required
        icon={MapPin}
        placeholder="Digite a cidade. Ex.: Goiânia"
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setAberto(true);
          setAtivo(-1);
        }}
        onFocus={() => setAberto(true)}
        onBlur={() => setAberto(false)}
        onKeyDown={aoTeclar}
        error={error}
        maxLength={150}
        autoComplete="off"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={mostrar}
        aria-controls={listaId}
        aria-activedescendant={mostrar && ativo >= 0 ? idOpcao(ativo) : undefined}
        {...props}
      />

      {mostrar && (
        <ul
          id={listaId}
          role="listbox"
          aria-label="Cidades sugeridas"
          style={{ top: topo }}
          className="absolute inset-x-0 z-20 max-h-64 overflow-y-auto rounded-lg border border-slate-200 bg-superficie py-1 shadow-lg"
        >
          {sugestoes.map((rotulo, i) => {
            const [nome, uf] = rotulo.split(/ - (?=[A-Z]{2}$)/);
            return (
              <li
                key={rotulo}
                id={idOpcao(i)}
                role="option"
                aria-selected={i === ativo}
                onMouseDown={(e) => e.preventDefault()} // não tira o foco do campo antes do clique
                onClick={() => escolher(rotulo)}
                onMouseEnter={() => setAtivo(i)}
                className={cn(
                  "flex cursor-pointer items-center justify-between gap-3 px-3 py-2 text-sm",
                  i === ativo ? "bg-brand-50 text-brand-900" : "text-slate-700"
                )}
              >
                <span className="truncate">{nome}</span>
                <span className="shrink-0 text-xs font-medium text-slate-400">{uf}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
