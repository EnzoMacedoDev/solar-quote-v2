import api from "./api";

/** Gestão de usuários (somente administradores). */
export async function listarUsuarios() {
  const { data } = await api.get("/usuarios");
  return data;
}

export async function criarUsuario(dados) {
  const { data } = await api.post("/usuarios", dados);
  return data;
}

export async function atualizarUsuario(id, dados) {
  const { data } = await api.put(`/usuarios/${id}`, dados);
  return data;
}

export async function alterarSituacaoUsuario(id, ativo) {
  const { data } = await api.patch(`/usuarios/${id}/situacao`, { ativo });
  return data;
}

export async function redefinirSenhaUsuario(id, novaSenha) {
  await api.patch(`/usuarios/${id}/senha`, { novaSenha });
}
