import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Header from "../components/layout/Header";
import Sidebar from "../components/layout/Sidebar";
import ErrorBoundary from "../components/ui/ErrorBoundary";

/** Estrutura de todas as telas internas: sidebar + header + conteúdo. */
export default function AppLayout() {
  const [menuAberto, setMenuAberto] = useState(false);
  const { pathname } = useLocation();

  // fecha a gaveta do celular ao trocar de página
  useEffect(() => {
    setMenuAberto(false);
  }, [pathname]);

  return (
    <div className="min-h-dvh">
      <Sidebar aberta={menuAberto} onFechar={() => setMenuAberto(false)} />

      <div className="lg:pl-64">
        <Header onAbrirMenu={() => setMenuAberto(true)} />
        <main className="mx-auto w-full max-w-screen-2xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <ErrorBoundary key={pathname}>
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}
