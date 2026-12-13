// Leitura de números digitados. Rodar: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { lerDecimal, temNoMaximoCasas } from "./numeros.js";

test("lê formato brasileiro e internacional", () => {
  const casos = [
    ["1.234,56", 1234.56], ["318,75", 318.75], ["318.75", 318.75], ["2.700", 2700],
    ["1.500.000", 1500000], ["1000", 1000], ["R$ 1.700,00", 1700], ["0,5", 0.5], ["1.5", 1.5],
  ];
  for (const [texto, esperado] of casos) assert.equal(lerDecimal(texto), esperado, texto);
});

test("vazio é null e texto inválido é NaN", () => {
  assert.equal(lerDecimal(""), null);
  assert.equal(lerDecimal("   "), null);
  assert.ok(Number.isNaN(lerDecimal("abc")));
});

test("casas decimais", () => {
  assert.ok(temNoMaximoCasas(532.58, 2));
  assert.ok(temNoMaximoCasas(1.1 + 2.2, 2));
  assert.ok(!temNoMaximoCasas(1.005, 2));
});
