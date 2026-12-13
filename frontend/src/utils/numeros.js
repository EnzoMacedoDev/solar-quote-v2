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
