import { useId } from "react";
import { ListChecks, Plus, Trash2 } from "lucide-react";
import Button from "../ui/Button";
import Input from "../ui/Input";
import SecaoFormulario from "./SecaoFormulario";
import { novoItem } from "../../utils/orcamentoForm";

const SUGESTOES_DESCRICAO = [
  "Estrutura fixação - PERFIL",
  "Material elétrico/DPS/Disjuntores",
  "Eletrodutos/Componentes",
];
const SUGESTOES_UNIDADE = ["un", "kit", "m", "pç", "cj"];

/** Lista editável de itens adicionais (descrição, quantidade, unidade). */
export default function ItensEditor({ itens, onChange, erros }) {
  const listaDescricoes = useId();
  const listaUnidades = useId();

  const alterar = (chave, campo, valor) =>
    onChange(itens.map((item) => (item.chave === chave ? { ...item, [campo]: valor } : item)));
  const remover = (chave) => onChange(itens.filter((item) => item.chave !== chave));
  const adicionar = () => onChange([...itens, novoItem()]);

  return (
    <SecaoFormulario
      icon={ListChecks}
      titulo="Itens adicionais"
      descricao="Estrutura, materiais, serviços... (opcional)"
      acoes={<Button size="sm" icon={Plus} onClick={adicionar}>Adicionar item</Button>}
    >
      {itens.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-200 px-4 py-5 text-center text-sm text-slate-500">
          Nenhum item adicionado.
        </p>
      ) : (
        <div className="space-y-3">
          <div className="hidden grid-cols-[minmax(0,1fr)_7rem_6rem_2.5rem] gap-2 px-1 text-xs font-medium text-slate-500 sm:grid">
            <span>Descrição</span>
            <span>Quantidade</span>
            <span>Unidade</span>
          </div>
          {itens.map((item, i) => (
            <div
              key={item.chave}
              className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_2.5rem] gap-2 rounded-lg border border-slate-100 p-2 sm:grid-cols-[minmax(0,1fr)_7rem_6rem_2.5rem] sm:border-0 sm:p-0"
            >
              <Input
                aria-label={`Descrição do item ${i + 1}`}
                placeholder="Ex.: Estrutura fixação - PERFIL"
                value={item.descricao}
                onChange={(e) => alterar(item.chave, "descricao", e.target.value)}
                error={erros[`itens[${i}].descricao`]}
                list={listaDescricoes}
                maxLength={200}
                className="col-span-3 sm:col-span-1"
              />
              <Input
                aria-label={`Quantidade do item ${i + 1}`}
                placeholder="10"
                inputMode="decimal"
                value={item.quantidade}
                onChange={(e) => alterar(item.chave, "quantidade", e.target.value)}
                error={erros[`itens[${i}].quantidade`]}
              />
              <Input
                aria-label={`Unidade do item ${i + 1}`}
                placeholder="kit"
                value={item.unidade}
                onChange={(e) => alterar(item.chave, "unidade", e.target.value)}
                error={erros[`itens[${i}].unidade`]}
                list={listaUnidades}
                maxLength={20}
              />
              <Button variant="danger-ghost" icon={Trash2} onClick={() => remover(item.chave)} aria-label={`Remover item ${i + 1}`} />
            </div>
          ))}
        </div>
      )}
      <datalist id={listaDescricoes}>
        {SUGESTOES_DESCRICAO.map((s) => <option key={s} value={s} />)}
      </datalist>
      <datalist id={listaUnidades}>
        {SUGESTOES_UNIDADE.map((s) => <option key={s} value={s} />)}
      </datalist>
    </SecaoFormulario>
  );
}
