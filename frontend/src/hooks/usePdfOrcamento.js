import { useState } from "react";
import { gerarPdfOrcamento } from "../services/orcamentoService";
import { useToast } from "./useToast";

function baixarArquivo(blob, nome) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = nome;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/**
 * Gera o PDF de um orçamento para visualizar (nova aba) ou baixar.
 * gerando: id do orçamento em geração (para mostrar carregando no botão).
 */
export function usePdfOrcamento() {
  const toast = useToast();
  const [gerando, setGerando] = useState(null);

  const baixar = async (orcamento) => {
    setGerando(orcamento.id);
    try {
      const { blob, nome } = await gerarPdfOrcamento(orcamento.id, orcamento.codigo);
      baixarArquivo(blob, nome);
    } catch (e) {
      toast.error(e.mensagem, "Não foi possível gerar o PDF");
    } finally {
      setGerando(null);
    }
  };

  const visualizar = async (orcamento) => {
    // a aba precisa ser aberta já no clique, senão o navegador bloqueia
    const aba = window.open("", "_blank");
    aba?.document.write("<p style='font-family:sans-serif;padding:24px'>Gerando PDF…</p>");
    setGerando(orcamento.id);
    try {
      const { blob, nome } = await gerarPdfOrcamento(orcamento.id, orcamento.codigo);
      if (aba) {
        const url = URL.createObjectURL(blob);
        aba.location.href = url;
        setTimeout(() => URL.revokeObjectURL(url), 60_000);
      } else {
        baixarArquivo(blob, nome);
      }
    } catch (e) {
      aba?.close();
      toast.error(e.mensagem, "Não foi possível gerar o PDF");
    } finally {
      setGerando(null);
    }
  };

  return { baixar, visualizar, gerando };
}
