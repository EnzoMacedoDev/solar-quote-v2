import { useContext } from "react";
import { ToastContext } from "../context/ToastContext";

/**
 * const toast = useToast();
 * toast.success("Painel cadastrado");
 * toast.error(erro.mensagem, "Não foi possível salvar");
 */
export function useToast() {
  const contexto = useContext(ToastContext);
  if (!contexto) throw new Error("useToast precisa estar dentro de <ToastProvider>");
  return contexto;
}
