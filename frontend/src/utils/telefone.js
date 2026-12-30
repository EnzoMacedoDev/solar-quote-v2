/** Telefones brasileiros: DDD + 8 ou 9 dígitos. A API recebe só os números. */

/** "+55 (62) 99999-8888" → "62999998888" */
export function limparTelefone(texto) {
  const numeros = String(texto ?? "").replace(/\D/g, "");
  // tira o 55 do Brasil quando o número veio com o código do país
  return numeros.length >= 12 && numeros.startsWith("55") ? numeros.slice(2) : numeros;
}

/** "62999998888" → "(62) 99999-8888". Texto que não é um telefone completo volta como veio. */
export function formatarTelefone(texto) {
  const n = limparTelefone(texto);
  if (n.length !== 10 && n.length !== 11) return String(texto ?? "");
  const corte = n.length - 4;
  return `(${n.slice(0, 2)}) ${n.slice(2, corte)}-${n.slice(corte)}`;
}

/** Mensagem de erro ou null. Vazio é aceito (campo opcional). */
export function validarTelefone(texto) {
  if (!String(texto ?? "").trim()) return null;
  return /^[1-9][1-9]\d{8,9}$/.test(limparTelefone(texto)) ? null : "Informe o DDD e o número. Ex.: (62) 99999-8888";
}
