import api from "./api";

/**
 * Consulta a situação da API e do banco.
 * A API responde 503 quando está no ar mas o banco não, por isso
 * aceitamos esse status como resposta válida (validateStatus).
 */
export async function verificarSaude() {
  const { data } = await api.get("/health", {
    validateStatus: (status) => status === 200 || status === 503,
  });
  return data;
}
