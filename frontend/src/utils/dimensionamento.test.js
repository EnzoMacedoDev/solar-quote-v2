// Testes da regra de cálculo. Rodar: npm test
// Os mesmos exemplos estão no backend (DimensionamentoCalculatorTest.java).
import { test } from "node:test";
import assert from "node:assert/strict";
import { calcularDimensionamento, validarQuantidade } from "./dimensionamento.js";
import { arredondar } from "./numeros.js";

const EXEMPLOS = [
  // quantidade, potência, total Wp, kWp, kWh exato, kWh exibido
  [9, 550, 4950, 4.95, 628.65, 628.65],
  [9, 615, 5535, 5.535, 702.945, 702.95],
  [3, 550, 1650, 1.65, 209.55, 209.55],
  [9, 715, 6435, 6.435, 817.245, 817.25],
  [1, 425, 425, 0.425, 53.975, 53.98],
];

for (const [qtd, wp, totalWp, kwp, kwh, kwhExibido] of EXEMPLOS) {
  test(`${qtd} painéis de ${wp} Wp`, () => {
    const r = calcularDimensionamento(qtd, wp);
    assert.equal(r.potenciaTotalWp, totalWp);
    assert.equal(arredondar(r.potenciaKwp, 3), kwp);
    assert.equal(arredondar(r.geracaoMensalKwh, 3), kwh);
    assert.equal(arredondar(r.geracaoMensalKwh, 2), kwhExibido);
  });
}

test("aceita quantidade digitada como texto", () => {
  assert.equal(calcularDimensionamento("9", 550).potenciaTotalWp, 4950);
});

test("recusa dados inválidos", () => {
  for (const qtd of [0, -1, 1.5, "", "abc", 10001]) {
    assert.equal(calcularDimensionamento(qtd, 550), null, `quantidade ${qtd}`);
    assert.notEqual(validarQuantidade(qtd), null);
  }
  assert.equal(calcularDimensionamento(9, 0), null);
});
