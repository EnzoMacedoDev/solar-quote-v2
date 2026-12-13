import { useEffect, useState } from "react";
import { KeyRound } from "lucide-react";
import Button from "../ui/Button";
import Modal from "../ui/Modal";
import SenhaInput from "../ui/SenhaInput";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../hooks/useToast";
import { alterarMinhaSenha } from "../../services/authService";
import { validarNovaSenha } from "../../utils/senha";

/** O usuário logado troca a própria senha. Outras sessões dele são encerradas; esta continua. */
export default function AlterarSenhaModal({ open, onClose }) {
  const toast = useToast();
  const { atualizarSessao } = useAuth();
  const [campos, setCampos] = useState({ atual: "", nova: "", confirmacao: "" });
  const [erros, setErros] = useState({});
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (open) {
      setCampos({ atual: "", nova: "", confirmacao: "" });
      setErros({});
      setSalvando(false);
    }
  }, [open]);

  if (!open) return null;

  const alterar = (campo) => (e) => {
    setCampos((atual) => ({ ...atual, [campo]: e.target.value }));
    setErros({});
  };

  const salvar = async (evento) => {
    evento.preventDefault();
    const { senha, confirmacao } = validarNovaSenha(campos.nova, campos.confirmacao);
    const encontrados = { ...(campos.atual ? {} : { atual: "Informe a senha atual." }), ...(senha && { nova: senha }), ...(confirmacao && { confirmacao }) };
    setErros(encontrados);
    if (Object.keys(encontrados).length > 0) return;

    setSalvando(true);
    try {
      atualizarSessao(await alterarMinhaSenha(campos.atual, campos.nova));
      toast.success("Use a nova senha no próximo login.", "Senha alterada");
      onClose();
    } catch (erro) {
      const mensagem = erro.campos?.[0]?.mensagem ?? erro.mensagem;
      setErros(mensagem.toLowerCase().includes("atual") ? { atual: mensagem } : { nova: mensagem });
      setSalvando(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      preventClose={salvando}
      size="sm"
      icon={KeyRound}
      title="Alterar minha senha"
      description="Sessões abertas em outros computadores serão encerradas."
      footer={
        <>
          <Button onClick={onClose} disabled={salvando}>Cancelar</Button>
          <Button type="submit" form="form-minha-senha" variant="primary" loading={salvando}>Alterar senha</Button>
        </>
      }
    >
      <form id="form-minha-senha" onSubmit={salvar} noValidate className="space-y-5">
        <SenhaInput label="Senha atual" required autoComplete="current-password" value={campos.atual} onChange={alterar("atual")} error={erros.atual} data-autofocus />
        <SenhaInput label="Nova senha" required autoComplete="new-password" value={campos.nova} onChange={alterar("nova")} error={erros.nova} hint="Mínimo de 8 caracteres." />
        <SenhaInput label="Confirmar nova senha" required autoComplete="new-password" value={campos.confirmacao} onChange={alterar("confirmacao")} error={erros.confirmacao} />
      </form>
    </Modal>
  );
}
