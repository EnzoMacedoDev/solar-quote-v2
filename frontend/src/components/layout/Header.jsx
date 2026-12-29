import { useLocation } from "react-router-dom";
import { Menu } from "lucide-react";
import { tituloDaRota } from "../../routes/navegacao";
import ApiStatusIndicator from "./ApiStatusIndicator";
import BotaoTema from "./BotaoTema";

export default function Header({ onAbrirMenu }) {
  const { pathname } = useLocation();
  const secao = tituloDaRota(pathname);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200 bg-superficie px-4 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onAbrirMenu}
        aria-label="Abrir menu"
        className="-ml-1 rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 lg:hidden"
      >
        <Menu className="size-5" aria-hidden />
      </button>

      <nav aria-label="Localização" className="min-w-0 flex-1 truncate text-sm">
        <span className="text-slate-400">SolarQuote</span>
        {secao && (
          <>
            <span className="mx-2 text-slate-300">/</span>
            <span className="font-medium text-slate-700">{secao}</span>
          </>
        )}
      </nav>

      <ApiStatusIndicator />
      <BotaoTema />
    </header>
  );
}
