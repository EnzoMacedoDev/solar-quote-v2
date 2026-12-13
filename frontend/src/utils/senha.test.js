import { test } from "node:test";
import assert from "node:assert/strict";
import { validarNovaSenha } from "./senha.js";

test("regras da senha", () => {
  assert.ok(validarNovaSenha("").senha);
  assert.ok(validarNovaSenha("1234567").senha, "7 caracteres é pouco");
  assert.deepEqual(validarNovaSenha("12345678", "12345678"), {});
  assert.ok(validarNovaSenha("12345678", "12345679").confirmacao);
  assert.ok(validarNovaSenha("x".repeat(73)).senha);
});
