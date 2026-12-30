import { formatarKwh, formatarKwp, formatarMoeda } from "./formatadores.js";
import { limparTelefone } from "./telefone.js";

/** Mensagem padrão do envio. O usuário pode mudar o texto antes de enviar. */
export function mensagemOrcamento(orcamento) {
  const { potenciaKwp, geracaoMensalKwh } = orcamento.sistema;
  return [
    `Olá, ${orcamento.clienteNome}! Tudo bem?`,
    `Segue o orçamento do seu sistema de energia solar de ${formatarKwp(potenciaKwp)}, com geração estimada de ${formatarKwh(geracaoMensalKwh)} por mês.`,
    `Valor total: ${formatarMoeda(orcamento.valorTotal)}`,
    "Todos os detalhes estão no PDF. Qualquer dúvida, é só me chamar!",
  ].join("\n\n");
}

/** Link que abre a conversa com o texto pronto (celular ou WhatsApp Web). */
export function linkWhatsapp(telefone, mensagem) {
  return `https://wa.me/55${limparTelefone(telefone)}?text=${encodeURIComponent(mensagem)}`;
}
