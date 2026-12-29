import { useState } from "react";
import { Moon, Sun } from "lucide-react";
import { aplicarTema, temaAtual } from "../../utils/tema";
import { cn } from "../../utils/cn";

/** Alterna entre modo claro e escuro. A escolha fica salva no navegador. */
export default function BotaoTema({ className }) {
  const [tema, setTema] = useState(temaAtual);
  const escuro = tema === "escuro";
  const texto = escuro ? "Usar modo claro" : "Usar modo escuro";
  const Icone = escuro ? Sun : Moon;

  const alternar = () => {
    const novo = escuro ? "claro" : "escuro";
    aplicarTema(novo);
    setTema(novo);
  };

  return (
    <button
      type="button"
      onClick={alternar}
      title={texto}
      aria-label={texto}
      className={cn(
        "rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800",
        "focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:outline-none",
        className
      )}
    >
      <Icone className="size-5" aria-hidden />
    </button>
  );
}
