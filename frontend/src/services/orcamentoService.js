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

export async function atualizarOrcamento(id, dados) {
  const { data } = await api.put(`/orcamentos/${id}`, dados);
  return data;
}

export async function alterarStatusOrcamento(id, status) {
  const { data } = await api.patch(`/orcamentos/${id}/status`, { status });
  return data;
}

export async function buscarHistoricoOrcamento(id) {
  const { data } = await api.get(`/orcamentos/${id}/historico`);
  return data;
}

/** Exclusão lógica: some da lista, mas fica guardado no banco. */
export async function excluirOrcamento(id) {
  await api.delete(`/orcamentos/${id}`);
}

/** Nome do arquivo informado pelo backend no cabeçalho Content-Disposition. */
function nomeDoArquivo(cabecalho, padrao) {
  const utf8 = /filename\*=UTF-8''([^;]+)/i.exec(cabecalho ?? "");
  if (utf8) return decodeURIComponent(utf8[1]);
  const simples = /filename="?([^";]+)"?/i.exec(cabecalho ?? "");
  return simples ? simples[1] : padrao;
}

/** Retorna { blob, nome } com o PDF do orçamento. */
export async function gerarPdfOrcamento(id, codigo) {
  const resposta = await api.get(`/orcamentos/${id}/pdf`, { responseType: "blob", timeout: 30000 });
  return {
    blob: resposta.data,
    nome: nomeDoArquivo(resposta.headers["content-disposition"], `Orcamento ${codigo}.pdf`),
  };
}
