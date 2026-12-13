/**
 * Regra oficial de dimensionamento da GDS Solar (cópia da classe
 * DimensionamentoCalculator do backend). Usada para mostrar os resultados
 * na hora; ao salvar um orçamento, o backend recalcula com a mesma regra.
 *
 *   potência total (Wp)  = quantidade × potência do painel
 *   potência (kWp)       = potência total ÷ 1000
 *   geração mensal (kWh) = potência (kWp) × 127
 *
 * Os mesmos exemplos são testados nos dois lados (dimensionamento.test.js).
 */
export const FATOR_GERACAO = 127;
export const QUANTIDADE_MAXIMA = 10000;

/** Mensagem de erro da quantidade digitada, ou null se estiver válida. */
export function validarQuantidade(quantidade) {
  if (quantidade === null || quantidade === undefined || quantidade === "") return "Informe a quantidade de painéis.";
  const numero = Number(quantidade);
  if (!Number.isInteger(numero)) return "Use um número inteiro de painéis.";
  if (numero <= 0) return "A quantidade deve ser maior que zero.";
  if (numero > QUANTIDADE_MAXIMA) return `A quantidade deve ser de no máximo ${QUANTIDADE_MAXIMA.toLocaleString("pt-BR")}.`;
  return null;
}

/**
 * Retorna { potenciaTotalWp, potenciaKwp, geracaoMensalKwh } ou null se os dados forem inválidos.
 * As contas são feitas em números inteiros (Wp) para evitar erros de casas decimais.
 */
export function calcularDimensionamento(quantidade, potenciaPainelWp) {
  const qtd = Number(quantidade);
  const potencia = Number(potenciaPainelWp);
  if (validarQuantidade(quantidade) || !Number.isInteger(potencia) || potencia <= 0) return null;

  const potenciaTotalWp = qtd * potencia;
  return {
    potenciaTotalWp,
    potenciaKwp: potenciaTotalWp / 1000,
    geracaoMensalKwh: (potenciaTotalWp * FATOR_GERACAO) / 1000,
  };
}
