import { useState } from "react";
import { KeyRound, LogOut } from "lucide-react";
import AlterarSenhaModal from "./AlterarSenhaModal";
import { useAuth } from "../../hooks/useAuth";

function iniciais(nome = "") {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "?";
  const primeira = partes[0][0];
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : "";
  return (primeira + ultima).toUpperCase();
}

/** Rodapé da sidebar: usuário logado e botão de sair. */
export default function UsuarioMenu() {
  const { usuario, sair } = useAuth();
  const [alterandoSenha, setAlterandoSenha] = useState(false);
  if (!usuario) return null;

  const botao =
    "rounded-lg p-2 text-brand-300 transition hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-sol-400 focus-visible:outline-none";

  return (
    <div className="border-t border-white/10 p-3">
      <div className="flex items-center gap-2 rounded-lg px-2 py-2">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sol-400 text-sm font-semibold text-brand-950">
          {iniciais(usuario.nome)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-white">{usuario.nome}</p>
          <p className="truncate text-xs text-brand-300">{usuario.email}</p>
        </div>
        <button type="button" onClick={() => setAlterandoSenha(true)} title="Alterar minha senha" aria-label="Alterar minha senha" className={botao}>
          <KeyRound className="size-4" aria-hidden />
        </button>
        <button type="button" onClick={sair} title="Sair" aria-label="Sair do sistema" className={botao}>
          <LogOut className="size-4" aria-hidden />
        </button>
      </div>
      <AlterarSenhaModal open={alterandoSenha} onClose={() => setAlterandoSenha(false)} />
    </div>
  );
}
