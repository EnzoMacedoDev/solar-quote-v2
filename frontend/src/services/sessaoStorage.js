/**
 * Guarda a sessão (token + usuário) no navegador, para não pedir login
 * a cada vez que a página é recarregada. Expira junto com o token.
 */
const CHAVE = "solarquote.sessao";

export function salvarSessao(sessao) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(sessao));
  } catch {
    // navegador sem armazenamento: a sessão dura só enquanto a aba estiver aberta
  }
}

export function lerSessao() {
  try {
    const sessao = JSON.parse(localStorage.getItem(CHAVE));
    if (!sessao?.token || !sessao?.expiraEm) return null;
    if (new Date(sessao.expiraEm) <= new Date()) {
      removerSessao();
      return null;
    }
    return sessao;
  } catch {
    return null;
  }
}

export function removerSessao() {
  try {
    localStorage.removeItem(CHAVE);
  } catch {
    // nada a fazer
  }
}
