import api from "./api";

/** Retorna { conteudo, pagina, tamanho, totalElementos, totalPaginas } */
export async function listarOrcamentos({ busca = "", status = "", pagina = 0, tamanho = 20 } = {}) {
  const { data } = await api.get("/orcamentos", {
    params: { busca: busca || undefined, status: status || undefined, pagina, tamanho },
  });
  return data;
}

/** Retorna { total, porStatus: { EM_ELABORACAO: 3, ... } } */
export async function contarOrcamentos() {
  const { data } = await api.get("/orcamentos/contagem");
  return data;
}

export async function buscarOrcamento(id) {
  const { data } = await api.get(`/orcamentos/${id}`);
  return data;
}

export async function criarOrcamento(dados) {
  const { data } = await api.post("/orcamentos", dados);
  return data;
}
