import { Pencil, Power, PowerOff, Trash2 } from "lucide-react";
import Button from "../ui/Button";

/** Botões de ação de um painel (usados na tabela e na lista do celular). */
export default function PainelAcoes({ painel, alterando, onEditar, onAlternarSituacao, onExcluir }) {
  return (
    <div className="flex items-center justify-end gap-1">
      <Button size="sm" variant="ghost" icon={Pencil} onClick={() => onEditar(painel)} aria-label={`Editar ${painel.nome}`} title="Editar" />
      <Button
        size="sm"
        variant="ghost"
        icon={painel.ativo ? PowerOff : Power}
        loading={alterando}
        onClick={() => onAlternarSituacao(painel)}
        className="w-[6.5rem]"
      >
        {painel.ativo ? "Desativar" : "Ativar"}
      </Button>
      <Button size="sm" variant="danger-ghost" icon={Trash2} onClick={() => onExcluir(painel)} aria-label={`Excluir ${painel.nome}`} title="Excluir" />
    </div>
  );
}
