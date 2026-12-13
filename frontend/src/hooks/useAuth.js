import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

/** const { usuario, autenticado, login, sair } = useAuth(); */
export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error("useAuth precisa estar dentro de <AuthProvider>");
  return contexto;
}
