// Busca de municípios. Rodar: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buscarCidades, montarIndice, normalizar } from "./cidades.js";

const dados = JSON.parse(readFileSync(new URL("../data/municipios.json", import.meta.url), "utf-8"));
const indice = montarIndice(dados);

test("lista oficial completa (IBGE)", () => {
  assert.equal(indice.length, 5571);
  assert.equal(dados.GO.length, 246);
});

test("ignora acento e maiúscula", () => {
  assert.equal(normalizar("  GOIÂNIA  "), "goiania");
  assert.equal(buscarCidades(indice, "goiania")[0], "Goiânia - GO");
});

test("Goiás aparece primeiro", () => {
  const r = buscarCidades(indice, "goian");
  assert.ok(r.length > 0);
  assert.ok(r.slice(0, 3).every((c) => c.endsWith(" - GO")), r.join(", "));
  assert.equal(buscarCidades(indice, "santa")[0].endsWith(" - GO"), true);
});

test("aceita a UF junto", () => {
  assert.equal(buscarCidades(indice, "goiania go")[0], "Goiânia - GO");
  assert.equal(buscarCidades(indice, "Goiânia - GO")[0], "Goiânia - GO");
  assert.equal(buscarCidades(indice, "campo grande ms")[0], "Campo Grande - MS");
});

test("acha pelo meio do nome", () => {
  assert.ok(buscarCidades(indice, "canedo").includes("Senador Canedo - GO"));
  assert.ok(buscarCidades(indice, "aparecida de goi").includes("Aparecida de Goiânia - GO"));
});

test("menos de 2 letras não sugere nada", () => {
  assert.deepEqual(buscarCidades(indice, "g"), []);
  assert.equal(buscarCidades(indice, "sao", 8).length, 8);
});

test("nome mais curto primeiro (Goiânia antes de Goianápolis)", () => {
  assert.equal(buscarCidades(indice, "goian")[0], "Goiânia - GO");
});
