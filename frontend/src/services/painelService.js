import api from "./api";

/** situacao: "TODOS" | "ATIVOS" | "INATIVOS" */
export async function listarPaineis({ busca = "", situacao = "TODOS" } = {}) {
  const { data } = await api.get("/paineis", { params: { busca: busca || undefined, situacao } });
  return data;
}

/** Só os ativos: calculadora e orçamentos. */
export async function listarPaineisAtivos() {
  const { data } = await api.get("/paineis/ativos");
  return data;
}

export async function criarPainel(dados) {
  const { data } = await api.post("/paineis", dados);
  return data;
}

export async function atualizarPainel(id, dados) {
  const { data } = await api.put(`/paineis/${id}`, dados);
  return data;
}

export async function alterarSituacaoPainel(id, ativo) {
  const { data } = await api.patch(`/paineis/${id}/situacao`, { ativo });
  return data;
}

export async function excluirPainel(id) {
  await api.delete(`/paineis/${id}`);
}
