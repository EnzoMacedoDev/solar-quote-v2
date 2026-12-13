import { useEffect, useId, useState } from "react";
import { User } from "lucide-react";
import Input from "../ui/Input";
import { useDebounce } from "../../hooks/useDebounce";
import { sugerirClientes } from "../../services/clienteService";

/**
 * Nome do cliente com sugestões de clientes já cadastrados.
 * Se o nome digitado for igual a um existente, o backend reaproveita o cadastro.
 */
export default function ClienteInput({ value, onChange, error, ...props }) {
  const listaId = useId();
  const [sugestoes, setSugestoes] = useState([]);
  const termo = useDebounce(value.trim(), 250);

  useEffect(() => {
    if (termo.length < 2) {
      setSugestoes([]);
      return;
    }
    let ativo = true;
    sugerirClientes(termo)
      .then((clientes) => ativo && setSugestoes(clientes))
      .catch(() => ativo && setSugestoes([]));
    return () => {
      ativo = false;
    };
  }, [termo]);

  const existente = sugestoes.some((c) => c.nome.toLowerCase() === value.trim().toLowerCase());

  return (
    <>
      <Input
        label="Nome do cliente"
        required
        icon={User}
        placeholder="João da Silva"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        error={error}
        list={listaId}
        autoComplete="off"
        maxLength={150}
        hint={existente ? "Cliente já cadastrado: o orçamento será vinculado a ele." : undefined}
        {...props}
      />
      <datalist id={listaId}>
        {sugestoes.map((c) => <option key={c.id} value={c.nome} />)}
      </datalist>
    </>
  );
}
