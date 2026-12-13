import axios from "axios";

/**
 * Cliente HTTP único do sistema. Todos os services usam esta instância.
 * Em desenvolvimento, VITE_API_URL fica vazio e as chamadas vão para /api (proxy do Vite).
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 15000,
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

api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(normalizarErro(error))
);

export default api;
