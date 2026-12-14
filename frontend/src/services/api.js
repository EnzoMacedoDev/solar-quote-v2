import axios from "axios";
import { lerSessao } from "./sessaoStorage";

/** Evento disparado quando a API responde 401 (sessão expirada ou inválida). */
export const EVENTO_SESSAO_EXPIRADA = "solarquote:sessao-expirada";

/**
 * Cliente HTTP único do sistema. Todos os services usam esta instância.
 * Em desenvolvimento, VITE_API_URL fica vazio e as chamadas vão para /api (proxy do Vite).
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  // no plano grátis do Render o servidor "dorme" e leva até ~1 min para acordar
  timeout: 90000,
  headers: { "Content-Type": "application/json" },
});

/**
 * Converte qualquer erro (rede, timeout, resposta da API) em um objeto previsível:
 * { status, mensagem, campos }
 * Assim as telas nunca precisam conhecer os detalhes do Axios.
 */
export function normalizarErro(error) {
  if (error.response) {
    const dados = error.response.data || {};
    return {
      status: error.response.status,
      mensagem: dados.mensagem || "Não foi possível concluir a operação.",
      campos: dados.campos || [],
    };
  }

  if (error.code === "ECONNABORTED") {
    return { status: 0, mensagem: "O servidor demorou para responder. Tente novamente.", campos: [] };
  }

  return { status: 0, mensagem: "Não foi possível conectar ao servidor.", campos: [] };
}

// envia o token em todas as requisições
api.interceptors.request.use((config) => {
  const sessao = lerSessao();
  if (sessao) config.headers.Authorization = `Bearer ${sessao.token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    // pedidos de arquivo (PDF) recebem o erro como Blob: converte para ler a mensagem
    const dados = error.response?.data;
    if (dados instanceof Blob && dados.type.includes("json")) {
      try {
        error.response.data = JSON.parse(await dados.text());
      } catch {
        // mantém a mensagem genérica
      }
    }
    const erro = normalizarErro(error);
    const ehLogin = error.config?.url?.endsWith("/auth/login");
    if (erro.status === 401 && !ehLogin) {
      window.dispatchEvent(new Event(EVENTO_SESSAO_EXPIRADA));
    }
    return Promise.reject(erro);
  }
);

export default api;
