// Telefone e link do WhatsApp. Rodar: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { formatarTelefone, limparTelefone, validarTelefone } from "./telefone.js";
import { linkWhatsapp, mensagemOrcamento } from "./whatsapp.js";

test("limpa símbolos e o código do Brasil", () => {
  assert.equal(limparTelefone("(62) 99999-8888"), "62999998888");
  assert.equal(limparTelefone("+55 62 99999-8888"), "62999998888");
  assert.equal(limparTelefone("+55 62 3333-4444"), "6233334444");
  assert.equal(limparTelefone("(55) 99999-8888"), "55999998888", "DDD 55 (RS) não é código do país");
});

test("formata celular e fixo", () => {
  assert.equal(formatarTelefone("62999998888"), "(62) 99999-8888");
  assert.equal(formatarTelefone("6233334444"), "(62) 3333-4444");
  assert.equal(formatarTelefone("6299"), "6299");
  assert.equal(formatarTelefone(null), "");
});

test("valida: vazio é aceito, incompleto não", () => {
  assert.equal(validarTelefone(""), null);
  assert.equal(validarTelefone("(62) 99999-8888"), null);
  assert.ok(validarTelefone("99999-8888"));
  assert.ok(validarTelefone("629999988887"));
  assert.ok(validarTelefone("abc"));
});

test("link abre no número certo com a mensagem inteira", () => {
  const mensagem = mensagemOrcamento({
    clienteNome: "João & Filhos",
    valorTotal: 14500,
    sistema: { potenciaKwp: 5.535, geracaoMensalKwh: 702.945 },
  });
  assert.match(mensagem, /5,535 kWp/);
  assert.match(mensagem, /702,95 kWh/);
  assert.match(mensagem, /14\.500,00/);
  const url = new URL(linkWhatsapp("(62) 99999-8888", mensagem));
  assert.equal(url.origin + url.pathname, "https://wa.me/5562999998888");
  assert.equal(url.searchParams.get("text"), mensagem);
});
