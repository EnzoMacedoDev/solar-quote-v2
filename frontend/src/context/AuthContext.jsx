import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import { EVENTO_SESSAO_EXPIRADA } from "../services/api";
import { buscarUsuarioAtual, entrar } from "../services/authService";
import { lerSessao, removerSessao, salvarSessao } from "../services/sessaoStorage";
import { useToast } from "../hooks/useToast";

export const AuthContext = createContext(null);

/**
 * Controla quem está logado.
 * - Ao abrir o sistema, confirma com a API se a sessão salva ainda vale
 * - Sai automaticamente quando o token expira ou a API responde 401
 */
export function AuthProvider({ children }) {
  const toast = useToast();
  const [usuario, setUsuario] = useState(null);
  const [expiraEm, setExpiraEm] = useState(null);
  const [verificando, setVerificando] = useState(true);

  const sair = useCallback(() => {
    removerSessao();
    setUsuario(null);
    setExpiraEm(null);
  }, []);

  // valida a sessão salva ao carregar a página
  useEffect(() => {
    const sessao = lerSessao();
    if (!sessao) {
      setVerificando(false);
      return;
    }

    buscarUsuarioAtual()
      .then((dados) => {
        setUsuario(dados);
        setExpiraEm(sessao.expiraEm);
        salvarSessao({ ...sessao, usuario: dados });
      })
      .catch((erro) => {
        // sem conexão: mantém a sessão salva; 401: sessão inválida
        if (erro.status === 0) {
          setUsuario(sessao.usuario);
          setExpiraEm(sessao.expiraEm);
        } else {
          removerSessao();
        }
      })
      .finally(() => setVerificando(false));
  }, []);

  // a API recusou o token (expirado, usuário desativado...)
  useEffect(() => {
    const aoExpirar = () => {
      if (!lerSessao() && !usuario) return;
      sair();
      toast.info("Sua sessão expirou. Entre novamente para continuar.");
    };
    window.addEventListener(EVENTO_SESSAO_EXPIRADA, aoExpirar);
    return () => window.removeEventListener(EVENTO_SESSAO_EXPIRADA, aoExpirar);
  }, [sair, toast, usuario]);

  // sai sozinho na hora em que o token expira
  useEffect(() => {
    if (!expiraEm) return undefined;
    const restante = new Date(expiraEm).getTime() - Date.now();
    const timer = setTimeout(() => {
      sair();
      toast.info("Sua sessão expirou. Entre novamente para continuar.");
    }, Math.max(restante, 0));
    return () => clearTimeout(timer);
  }, [expiraEm, sair, toast]);

  const login = useCallback(async (email, senha) => {
    const sessao = await entrar(email, senha);
    salvarSessao(sessao);
    setUsuario(sessao.usuario);
    setExpiraEm(sessao.expiraEm);
    return sessao.usuario;
  }, []);

  /** Troca a sessão atual por uma nova (ex.: depois de alterar a senha). */
  const atualizarSessao = useCallback((sessao) => {
    salvarSessao(sessao);
    setUsuario(sessao.usuario);
    setExpiraEm(sessao.expiraEm);
  }, []);

  const valor = useMemo(
    () => ({ usuario, autenticado: Boolean(usuario), verificando, login, sair, atualizarSessao }),
    [usuario, verificando, login, sair, atualizarSessao]
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}
