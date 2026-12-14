/**
 * Tipos de oferta do PDF. O "value" é o texto gravado no orçamento (nomeOferta)
 * e mostrado na faixa do PDF; o backend aceita só esses dois.
 */
export const TIPOS_OFERTA = [
  { value: "BLACK FRIDAY", label: "Black Friday" },
  { value: "PROMOÇÃO", label: "Promoção" },
];

export const TIPO_OFERTA_PADRAO = TIPOS_OFERTA[0].value;

/** "BLACK FRIDAY" → "Black Friday". Valor desconhecido volta como veio. */
export function rotuloOferta(valor) {
  return TIPOS_OFERTA.find((t) => t.value === valor)?.label ?? valor ?? "Oferta especial";
}
