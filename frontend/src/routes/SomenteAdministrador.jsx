import { useAuth } from "../hooks/useAuth";
import NaoEncontradaPage from "../pages/NaoEncontrada/NaoEncontradaPage";

/** Para quem não é administrador, a página não existe. A API também bloqueia (403). */
export default function SomenteAdministrador({ children }) {
  const { usuario } = useAuth();
  return usuario?.administrador ? children : <NaoEncontradaPage />;
}
