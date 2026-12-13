import { NavLink } from "react-router-dom";
import { Component, Users, X } from "lucide-react";
import { podeVerComponentes } from "../../config/acesso";
import { useAuth } from "../../hooks/useAuth";
import { ITENS_NAVEGACAO } from "../../routes/navegacao";
import { cn } from "../../utils/cn";
import Logo from "./Logo";
import UsuarioMenu from "./UsuarioMenu";

function ItemMenu({ to, label, icon: Icone, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(
          "relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
          "focus-visible:ring-2 focus-visible:ring-sol-400 focus-visible:outline-none",
          isActive
            ? "bg-white/10 text-white before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-sol-400"
            : "text-brand-200 hover:bg-white/5 hover:text-white"
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icone className={cn("size-[18px]", isActive ? "text-sol-400" : "text-brand-300")} aria-hidden />
          {label}
        </>
      )}
    </NavLink>
  );
}

/**
 * Menu lateral. No desktop fica fixo; em telas menores vira uma gaveta
 * que abre pelo botão do header (aberta / onFechar).
 */
export default function Sidebar({ aberta, onFechar }) {
  const { usuario } = useAuth();

  return (
    <>
      <div
        className={cn(
          "fixed inset-0 z-40 bg-slate-950/50 transition-opacity lg:hidden",
          aberta ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        onClick={onFechar}
        aria-hidden
      />

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-brand-950 transition-transform duration-200",
          "lg:translate-x-0",
          aberta ? "translate-x-0" : "-translate-x-full"
        )}
        aria-label="Menu principal"
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <Logo />
          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar menu"
            className="rounded-lg p-1.5 text-brand-300 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
          <p className="px-3 pb-2 text-xs font-medium tracking-wider text-brand-400 uppercase">Menu</p>
          {ITENS_NAVEGACAO.map((item) => (
            <ItemMenu key={item.to} {...item} />
          ))}

          {usuario?.administrador && (
            <div className="pt-6">
              <p className="px-3 pb-2 text-xs font-medium tracking-wider text-brand-400 uppercase">Administração</p>
              <ItemMenu to="/usuarios" label="Usuários" icon={Users} />
            </div>
          )}

          {podeVerComponentes(usuario) && (
            <div className="pt-6">
              <p className="px-3 pb-2 text-xs font-medium tracking-wider text-brand-400 uppercase">Desenvolvimento</p>
              <ItemMenu to="/componentes" label="Componentes" icon={Component} />
            </div>
          )}
        </nav>

        <UsuarioMenu />
      </aside>
    </>
  );
}
