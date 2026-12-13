/**
 * Desloca a vírgula decimal usando notação científica em texto,
 * evitando erros de ponto flutuante (ex.: 702.945 * 100 = 70294.49999...).
 */
function deslocarCasas(valor, casas) {
  const [mantissa, expoente = "0"] = String(valor).split("e");
  return Number(`${mantissa}e${Number(expoente) + casas}`);
}

/**
 * Arredonda "para cima no meio" (HALF_UP), igual ao BigDecimal do backend.
 * arredondar(702.945, 2) === 702.95
 */
export function arredondar(valor, casas = 2) {
  if (!Number.isFinite(valor)) return 0;
  return deslocarCasas(Math.round(deslocarCasas(valor, casas)), -casas);
}

/**
 * Converte texto digitado em número, aceitando o formato brasileiro.
 * "1.234,56" → 1234.56 · "318,75" → 318.75 · "318.75" → 318.75 · "" → null
 */
export function lerDecimal(texto) {
  if (texto === null || texto === undefined) return null;
  let valor = String(texto).trim().replace(/\s|R\$/g, "");
  if (valor === "") return null;
  if (valor.includes(",")) valor = valor.replace(/\./g, "").replace(",", ".");
  const numero = Number(valor);
  return Number.isFinite(numero) ? numero : NaN;
}

/** Número para mostrar dentro de um campo editável: 318.75 → "318,75" */
export function decimalParaCampo(valor, casas = 2) {
  if (valor === null || valor === undefined || valor === "") return "";
  return Number(valor).toFixed(casas).replace(".", ",");
}
