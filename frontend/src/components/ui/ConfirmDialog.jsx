import { useState } from "react";
import { TriangleAlert } from "lucide-react";
import Button from "./Button";
import Modal from "./Modal";

/**
 * Confirmação antes de ações destrutivas.
 * onConfirm pode ser assíncrono: o botão mostra carregando até terminar.
 * Se onConfirm lançar erro, o diálogo continua aberto (quem chamou mostra a mensagem).
 */
export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = "Tem certeza?",
  message,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  variant = "danger",
}) {
  const [processando, setProcessando] = useState(false);

  const confirmar = async () => {
    setProcessando(true);
    try {
      await onConfirm();
      onClose();
    } catch {
      // o erro já é tratado por quem chamou (ex.: toast de erro)
    } finally {
      setProcessando(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      preventClose={processando}
      footer={
        <>
          <Button onClick={onClose} disabled={processando}>{cancelLabel}</Button>
          <Button variant={variant} onClick={confirmar} loading={processando} data-autofocus>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex gap-4">
        <span
          className={
            variant === "danger"
              ? "flex size-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600"
              : "flex size-10 shrink-0 items-center justify-center rounded-full bg-sol-100 text-sol-700"
          }
        >
          <TriangleAlert className="size-5" aria-hidden />
        </span>
        <p className="pt-2 text-sm text-slate-600">{message}</p>
      </div>
    </Modal>
  );
}
