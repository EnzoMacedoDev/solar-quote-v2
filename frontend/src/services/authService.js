import api from "./api";

/** Retorna { token, expiraEm, usuario: { id, nome, email } } */
export async function entrar(email, senha) {
  const { data } = await api.post("/auth/login", { email, senha });
  return data;
}

/** Dados do usuário dono do token atual. */
export async function buscarUsuarioAtual() {
  const { data } = await api.get("/auth/me");
  return data;
}

/** Troca a própria senha. Retorna uma sessão nova { token, expiraEm, usuario }. */
export async function alterarMinhaSenha(senhaAtual, novaSenha) {
  const { data } = await api.patch("/auth/senha", { senhaAtual, novaSenha });
  return data;
}
