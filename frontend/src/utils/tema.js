/**
 * Tema do sistema: "claro" ou "escuro".
 * Sem escolha salva, segue a preferência do aparelho.
 * O tema inicial é aplicado por um script no index.html, antes da tela aparecer
 * (evita o "flash" branco). Se mudar a chave aqui, mude lá também.
 */
export const CHAVE_TEMA = "solarquote.tema";

export function temaAtual() {
  return document.documentElement.dataset.tema === "escuro" ? "escuro" : "claro";
}

export function aplicarTema(tema) {
  document.documentElement.dataset.tema = tema;
  try {
    localStorage.setItem(CHAVE_TEMA, tema);
  } catch {
    // navegador sem armazenamento: o tema vale só enquanto a página estiver aberta
  }
}
