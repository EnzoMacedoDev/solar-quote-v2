// Validação e montagem do orçamento. Rodar: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { formularioDoOrcamento, formularioVazio, montarPayload, novoItem, validarOrcamento } from "./orcamentoForm.js";

const valido = () =>
  formularioVazio({
    clienteNome: "  Paulo Marcos  ",
    localInstalacao: "Goiânia - GO",
    painelId: "4",
    quantidadePaineis: "3",
    itens: [novoItem({ descricao: "Material elétrico", quantidade: "10", unidade: "kit" })],
    valorEntrada: "1.700,00",
    valorInstalacao: "1000",
    valorTotal: "2.700",
  });

test("formulário completo não tem erros", () => {
  assert.deepEqual(validarOrcamento(valido()), {});
});

test("campos obrigatórios", () => {
  const erros = validarOrcamento(formularioVazio());
  for (const campo of ["clienteNome", "localInstalacao", "painelId", "quantidadePaineis", "valorTotal"]) {
    assert.ok(erros[campo], campo);
  }
  assert.equal(erros.valorEntrada, undefined, "entrada é opcional");
  assert.equal(erros.valorInstalacao, undefined, "na instalação é opcional");
});

test("valores inválidos", () => {
  const f = valido();
  f.valorTotal = "-5";
  f.valorEntrada = "abc";
  f.quantidadePaineis = "0";
  f.itens = [novoItem({ descricao: "", quantidade: "1,234" })];
  const erros = validarOrcamento(f);
  assert.ok(erros.valorTotal);
  assert.ok(erros.valorEntrada);
  assert.ok(erros.quantidadePaineis);
  assert.ok(erros["itens[0].descricao"]);
  assert.ok(erros["itens[0].quantidade"]);
});

test("payload converte números no formato brasileiro", () => {
  const p = montarPayload(valido());
  assert.equal(p.clienteNome, "Paulo Marcos");
  assert.equal(p.painelId, 4);
  assert.equal(p.quantidadePaineis, 3);
  assert.equal(p.valorEntrada, 1700);
  assert.equal(p.valorInstalacao, 1000);
  assert.equal(p.valorTotal, 2700);
  assert.deepEqual(p.itens, [{ descricao: "Material elétrico", quantidade: 10, unidade: "kit" }]);
});

test("entrada vazia vai como null", () => {
  const f = valido();
  f.valorEntrada = "";
  assert.equal(montarPayload(f).valorEntrada, null);
});

test("quantidade de item aceita decimais", () => {
  const f = valido();
  f.itens = [novoItem({ descricao: "Cabo", quantidade: "2,5", unidade: "m" })];
  assert.deepEqual(validarOrcamento(f), {});
  assert.equal(montarPayload(f).itens[0].quantidade, 2.5);
});

test("edição: orçamento salvo volta para o formulário e gera o mesmo payload", () => {
  const salvo = {
    clienteNome: "Paulo", localInstalacao: "Goiânia - GO",
    sistema: { painelId: 4, quantidadePaineis: 3 },
    itens: [{ descricao: "Cabo", quantidade: 2.5, unidade: "m" }, { descricao: "Kit", quantidade: 10, unidade: null }],
    valorEntrada: 1700, valorInstalacao: null, valorTotal: 2700.5,
  };
  const f = formularioDoOrcamento(salvo);
  assert.equal(f.itens[0].quantidade, "2,5");
  assert.equal(f.itens[1].quantidade, "10");
  assert.equal(f.valorEntrada, "1700,00");
  assert.equal(f.valorInstalacao, "");
  assert.deepEqual(validarOrcamento(f), {});
  const p = montarPayload(f);
  assert.equal(p.valorTotal, 2700.5);
  assert.equal(p.valorInstalacao, null);
  assert.deepEqual(p.itens[1], { descricao: "Kit", quantidade: 10, unidade: null });
});

test("oferta: desmarcada não envia nada; marcada exige valor maior que o total", () => {
  const f = valido();
  f.valorSemDesconto = "49.572,00";
  assert.equal(montarPayload(f).valorSemDesconto, null, "sem marcar, ignora o valor digitado");
  assert.equal(montarPayload(f).nomeOferta, null);

  f.temOferta = true;
  f.valorSemDesconto = "";
  assert.ok(validarOrcamento(f).valorSemDesconto, "marcada exige o valor");

  f.valorSemDesconto = "2.700,00";
  assert.ok(validarOrcamento(f).valorSemDesconto, "igual ao total não pode");

  f.valorSemDesconto = "49.572,00";
  f.tipoOferta = "PROMOÇÃO";
  assert.deepEqual(validarOrcamento(f), {});
  const p = montarPayload(f);
  assert.equal(p.valorSemDesconto, 49572);
  assert.equal(p.nomeOferta, "PROMOÇÃO");
});

test("oferta: edição de orçamento com oferta volta marcada", () => {
  const f = formularioDoOrcamento({
    clienteNome: "Shirley", localInstalacao: "Goiânia - GO",
    sistema: { painelId: 4, quantidadePaineis: 41 }, itens: [],
    valorEntrada: null, valorInstalacao: null, valorTotal: 45900,
    valorSemDesconto: 49572, nomeOferta: "BLACK FRIDAY",
  });
  assert.equal(f.temOferta, true);
  assert.equal(f.tipoOferta, "BLACK FRIDAY");
  assert.equal(f.valorSemDesconto, "49572,00");
});

test("telefone: opcional, vai só com números e perde o WhatsApp quando vazio", () => {
  const f = valido();
  assert.equal(montarPayload(f).telefone, null);
  assert.equal(montarPayload(f).telefoneWhatsapp, false);
  f.telefone = "(62) 99999-8888";
  assert.equal(montarPayload(f).telefone, "62999998888");
  assert.equal(montarPayload(f).telefoneWhatsapp, true);
  f.telefoneWhatsapp = false;
  assert.equal(montarPayload(f).telefoneWhatsapp, false);
  f.telefone = "abc";
  assert.ok(validarOrcamento(f).telefone);
});
