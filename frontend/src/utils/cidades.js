/**
 * Busca de municípios para o campo "Local da instalação".
 * A lista oficial do IBGE (5.571 municípios) fica em src/data/municipios.json
 * e só é carregada quando o formulário é aberto.
 */

/** Estado que aparece primeiro nas sugestões (a GDS atende Goiânia e região). */
export const UF_PRIORITARIA = "GO";

/** "Goiânia" → "goiania" (sem acento e minúsculo, para comparar). */
export function normalizar(texto) {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/** Formato gravado no orçamento: "Goiânia - GO". */
export function rotuloCidade(nome, uf) {
  return `${nome} - ${uf}`;
}

/** { GO: ["Abadia de Goiás", ...], ... } → lista pronta para busca. */
export function montarIndice(porEstado) {
  const lista = [];
  for (const [uf, nomes] of Object.entries(porEstado)) {
    for (const nome of nomes) {
      const nomeNormalizado = normalizar(nome);
      lista.push({
        rotulo: rotuloCidade(nome, uf),
        uf,
        nome: nomeNormalizado,
        palavras: nomeNormalizado.split(/[\s'-]+/),
        completo: normalizar(rotuloCidade(nome, uf)),
      });
    }
  }
  return lista;
}

let carregamento = null;

/** Carrega a lista uma vez só (import dinâmico: vira um arquivo separado no build). */
export function carregarMunicipios() {
  carregamento ??= import("../data/municipios.json").then((modulo) => montarIndice(modulo.default));
  return carregamento;
}

/** 0 = nome começa com o termo · 1 = alguma palavra começa · 2 = contém · null = não combina. */
function classificar(cidade, termo) {
  if (cidade.nome.startsWith(termo) || cidade.completo.startsWith(termo)) return 0;
  if (cidade.palavras.some((p) => p.startsWith(termo))) return 1;
  if (cidade.completo.includes(termo)) return 2;
  return null;
}

/**
 * Sugestões para o texto digitado. Ignora acento e maiúscula, aceita "goiania go"
 * ou "goiania - go". Ordem: melhor combinação, Goiás primeiro, nome mais curto, ordem alfabética.
 */
export function buscarCidades(indice, texto, limite = 8) {
  const termo = normalizar(texto)
    .replace(/\s*-\s*/g, " - ")
    .replace(/([^-]) ([a-z]{2})$/, "$1 - $2");
  if (termo.length < 2) return [];

  const encontradas = [];
  for (const cidade of indice) {
    const classe = classificar(cidade, termo);
    if (classe !== null) encontradas.push({ cidade, classe });
  }

  encontradas.sort(
    (a, b) =>
      a.classe - b.classe ||
      (b.cidade.uf === UF_PRIORITARIA) - (a.cidade.uf === UF_PRIORITARIA) ||
      a.cidade.nome.length - b.cidade.nome.length ||
      a.cidade.nome.localeCompare(b.cidade.nome) ||
      a.cidade.uf.localeCompare(b.cidade.uf)
  );
  return encontradas.slice(0, limite).map((e) => e.cidade.rotulo);
}
