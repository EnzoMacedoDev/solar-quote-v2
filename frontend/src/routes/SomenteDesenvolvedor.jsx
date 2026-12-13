import { podeVerComponentes } from "../config/acesso";
import { useAuth } from "../hooks/useAuth";
import NaoEncontradaPage from "../pages/NaoEncontrada/NaoEncontradaPage";

/** Para quem não é desenvolvedor, a página simplesmente não existe. */
export default function SomenteDesenvolvedor({ children }) {
  const { usuario } = useAuth();
  return podeVerComponentes(usuario) ? children : <NaoEncontradaPage />;
}
