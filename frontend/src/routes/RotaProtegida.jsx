import { Navigate, useLocation } from "react-router-dom";
import { PageLoader } from "../components/ui/Spinner";
import { useAuth } from "../hooks/useAuth";

/** Só mostra o conteúdo para quem está logado; senão, vai para /login. */
export default function RotaProtegida({ children }) {
  const { autenticado, verificando } = useAuth();
  const location = useLocation();

  if (verificando) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <PageLoader texto="Verificando sessão…" />
      </div>
    );
  }

  if (!autenticado) {
    return <Navigate to="/login" replace state={{ voltarPara: location.pathname }} />;
  }

  return children;
}
