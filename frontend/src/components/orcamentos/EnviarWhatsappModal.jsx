import { useCallback, useEffect, useId, useState } from "react";
import { MessageCircle, RefreshCw, Share2 } from "lucide-react";
import Button from "../ui/Button";
import Modal from "../ui/Modal";
import Spinner from "../ui/Spinner";
import { gerarPdfOrcamento } from "../../services/orcamentoService";
import { baixarArquivo } from "../../utils/arquivos";
import { formatarTelefone } from "../../utils/telefone";
import { linkWhatsapp, mensagemOrcamento } from "../../utils/whatsapp";

function podeCompartilhar(arquivo) {
  try {
    // só no celular: no computador o menu de compartilhar não costuma levar ao WhatsApp
    return window.matchMedia("(pointer: coarse)").matches && Boolean(navigator.canShare?.({ files: [arquivo] }));
  } catch {
    return false;
  }
}

/**
 * O PDF é gerado assim que a janela abre: o navegador só deixa compartilhar
 * ou abrir outra aba se isso acontecer na hora do clique.
 */
function EnviarWhatsapp({ orcamento, onClose, onEnviado }) {
  const mensagemId = useId();
  const [mensagem, setMensagem] = useState(() => mensagemOrcamento(orcamento));
  const [arquivo, setArquivo] = useState(null);
  const [erro, setErro] = useState("");

  const prepararPdf = useCallback(async () => {
    setErro("");
    try {
      const { blob, nome } = await gerarPdfOrcamento(orcamento.id, orcamento.codigo);
      setArquivo(new File([blob], nome, { type: "application/pdf" }));
    } catch (e) {
      setErro(e.mensagem);
    }
  }, [orcamento.id, orcamento.codigo]);

  useEffect(() => {
    prepararPdf();
  }, [prepararPdf]);

  const abrirConversa = () => {
    window.open(linkWhatsapp(orcamento.telefone, mensagem), "_blank", "noopener");
    baixarArquivo(arquivo, arquivo.name);
    onEnviado();
  };

  const compartilhar = async () => {
    try {
      await navigator.share({ files: [arquivo], text: mensagem });
      onEnviado();
    } catch (e) {
      // AbortError: a pessoa fechou o menu sem escolher ninguém
      if (e.name !== "AbortError") setErro("Não foi possível compartilhar. Use o botão \"Abrir conversa\".");
    }
  };

  const compartilhavel = arquivo && podeCompartilhar(arquivo);

  return (
    <Modal
      open
      onClose={onClose}
      icon={MessageCircle}
      title="Enviar pelo WhatsApp"
      description={`${orcamento.clienteNome} · ${formatarTelefone(orcamento.telefone)}`}
      footer={
        <>
          {compartilhavel && <Button icon={Share2} onClick={compartilhar}>Compartilhar com o PDF</Button>}
          <Button variant="primary" icon={MessageCircle} onClick={abrirConversa} disabled={!arquivo || !mensagem.trim()}>
            Abrir conversa
          </Button>
        </>
      }
    >
      <label htmlFor={mensagemId} className="mb-1.5 block text-sm font-medium text-slate-700">Mensagem</label>
      <textarea
        id={mensagemId}
        value={mensagem}
        onChange={(e) => setMensagem(e.target.value)}
        rows={9}
        maxLength={1500}
        className="w-full rounded-lg border border-slate-200 bg-superficie p-3 text-sm text-slate-800 transition outline-none hover:border-slate-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
      />

      {erro ? (
        <div role="alert" className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
          {erro}
          {!arquivo && <Button size="sm" icon={RefreshCw} onClick={prepararPdf}>Tentar de novo</Button>}
        </div>
      ) : !arquivo ? (
        <p role="status" className="mt-3 flex items-center gap-2 text-sm text-slate-500"><Spinner className="size-4" /> Preparando o PDF…</p>
      ) : (
        <div className="mt-3 space-y-1 text-sm text-slate-500">
          <p><span className="font-medium text-slate-700">Abrir conversa:</span> abre no número do cliente e baixa o PDF para você anexar.</p>
          {compartilhavel && (
            <p><span className="font-medium text-slate-700">Compartilhar:</span> leva o PDF já anexado, e você escolhe o contato.</p>
          )}
        </div>
      )}
    </Modal>
  );
}

/** Só monta quando aberto: cada abertura gera o PDF atual e a mensagem padrão. */
export default function EnviarWhatsappModal({ open, ...props }) {
  if (!open) return null;
  return <EnviarWhatsapp {...props} />;
}
