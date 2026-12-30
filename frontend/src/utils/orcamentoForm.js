import { validarQuantidade } from "./dimensionamento.js";
import { decimalParaCampo, lerDecimal, temNoMaximoCasas } from "./numeros.js";
import { TIPO_OFERTA_PADRAO, TIPOS_OFERTA } from "./oferta.js";
import { formatarTelefone, limparTelefone, validarTelefone } from "./telefone.js";

let proximaChave = 1;

/** Linha nova de item. A chave só serve para o React identificar a linha. */
export function novoItem(dados = {}) {
  return { chave: proximaChave++, descricao: "", quantidade: "", unidade: "", ...dados };
}

export function formularioVazio(inicial = {}) {
  return {
    clienteNome: "",
    localInstalacao: "",
    telefone: "",
    telefoneWhatsapp: true,
    painelId: "",
    quantidadePaineis: "",
    itens: [],
    valorEntrada: "",
    valorInstalacao: "",
    valorTotal: "",
    temOferta: false,
    tipoOferta: TIPO_OFERTA_PADRAO,
    valorSemDesconto: "",
    ...inicial,
  };
}

/** Número para campo editável sem casas desnecessárias: 10 → "10", 2.5 → "2,5". */
function quantidadeParaCampo(valor) {
  return String(Number(valor)).replace(".", ",");
}

/** Preenche o formulário com um orçamento existente (edição). */
export function formularioDoOrcamento(orcamento) {
  return formularioVazio({
    clienteNome: orcamento.clienteNome,
    localInstalacao: orcamento.localInstalacao,
    telefone: formatarTelefone(orcamento.telefone),
    telefoneWhatsapp: orcamento.telefone ? orcamento.telefoneWhatsapp : true,
    painelId: String(orcamento.sistema.painelId),
    quantidadePaineis: String(orcamento.sistema.quantidadePaineis),
    itens: orcamento.itens.map((item) =>
      novoItem({ descricao: item.descricao, quantidade: quantidadeParaCampo(item.quantidade), unidade: item.unidade ?? "" })
    ),
    valorEntrada: decimalParaCampo(orcamento.valorEntrada),
    valorInstalacao: decimalParaCampo(orcamento.valorInstalacao),
    valorTotal: decimalParaCampo(orcamento.valorTotal),
    temOferta: orcamento.valorSemDesconto != null,
    tipoOferta: TIPOS_OFERTA.some((t) => t.value === orcamento.nomeOferta) ? orcamento.nomeOferta : TIPO_OFERTA_PADRAO,
    valorSemDesconto: decimalParaCampo(orcamento.valorSemDesconto),
  });
}

function validarValor(texto, { obrigatorio, nome }) {
  const valor = lerDecimal(texto);
  if (valor === null) return obrigatorio ? `Informe ${nome}.` : null;
  if (Number.isNaN(valor)) return "Valor inválido. Ex.: 1.700,00";
  if (valor < 0) return "O valor não pode ser negativo.";
  if (!temNoMaximoCasas(valor, 2)) return "Use no máximo 2 casas decimais.";
  return null;
}

/**
 * Mesmas regras do backend (OrcamentoRequest). As chaves dos erros seguem
 * o formato da API (ex.: "itens[0].descricao"), para os dois se misturarem.
 */
export function validarOrcamento(f) {
  const erros = {};
  const definir = (campo, mensagem) => {
    if (mensagem) erros[campo] = mensagem;
  };

  if (!f.clienteNome.trim()) erros.clienteNome = "Informe o nome do cliente.";
  else if (f.clienteNome.trim().length > 150) erros.clienteNome = "Máximo de 150 caracteres.";

  if (!f.localInstalacao.trim()) erros.localInstalacao = "Informe o local da instalação.";
  else if (f.localInstalacao.trim().length > 150) erros.localInstalacao = "Máximo de 150 caracteres.";

  definir("telefone", validarTelefone(f.telefone));

  if (!f.painelId) erros.painelId = "Selecione o painel.";
  definir("quantidadePaineis", validarQuantidade(f.quantidadePaineis));

  f.itens.forEach((item, i) => {
    if (!item.descricao.trim()) erros[`itens[${i}].descricao`] = "Informe a descrição.";
    else if (item.descricao.trim().length > 200) erros[`itens[${i}].descricao`] = "Máximo de 200 caracteres.";

    const qtd = lerDecimal(item.quantidade);
    if (qtd === null) erros[`itens[${i}].quantidade`] = "Informe a quantidade.";
    else if (Number.isNaN(qtd) || qtd <= 0) erros[`itens[${i}].quantidade`] = "Deve ser maior que zero.";
    else if (!temNoMaximoCasas(qtd, 2)) erros[`itens[${i}].quantidade`] = "Máximo de 2 casas decimais.";

    if (item.unidade.trim().length > 20) erros[`itens[${i}].unidade`] = "Máximo de 20 caracteres.";
  });

  definir("valorEntrada", validarValor(f.valorEntrada, { obrigatorio: false }));
  definir("valorInstalacao", validarValor(f.valorInstalacao, { obrigatorio: false }));
  definir("valorTotal", validarValor(f.valorTotal, { obrigatorio: true, nome: "o valor total" }));

  if (f.temOferta) {
    definir("valorSemDesconto", validarValor(f.valorSemDesconto, { obrigatorio: true, nome: "o valor sem desconto" }));
    const semDesconto = lerDecimal(f.valorSemDesconto);
    const total = lerDecimal(f.valorTotal);
    if (!erros.valorSemDesconto && !erros.valorTotal && semDesconto <= total) {
      erros.valorSemDesconto = "Precisa ser maior que o valor total.";
    }
    if (!TIPOS_OFERTA.some((t) => t.value === f.tipoOferta)) erros.tipoOferta = "Escolha o tipo da oferta.";
  }

  return erros;
}

/** Converte o formulário no corpo esperado pela API. */
export function montarPayload(f) {
  return {
    clienteNome: f.clienteNome.trim(),
    localInstalacao: f.localInstalacao.trim(),
    telefone: limparTelefone(f.telefone) || null,
    telefoneWhatsapp: Boolean(limparTelefone(f.telefone)) && f.telefoneWhatsapp,
    painelId: Number(f.painelId),
    quantidadePaineis: Number(f.quantidadePaineis),
    itens: f.itens.map((item) => ({
      descricao: item.descricao.trim(),
      quantidade: lerDecimal(item.quantidade),
      unidade: item.unidade.trim() || null,
    })),
    valorEntrada: lerDecimal(f.valorEntrada),
    valorInstalacao: lerDecimal(f.valorInstalacao),
    valorTotal: lerDecimal(f.valorTotal),
    valorSemDesconto: f.temOferta ? lerDecimal(f.valorSemDesconto) : null,
    nomeOferta: f.temOferta ? f.tipoOferta : null,
  };
}
