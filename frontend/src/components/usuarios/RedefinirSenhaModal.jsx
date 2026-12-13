import { useEffect, useState } from "react";
import { KeyRound } from "lucide-react";
import Button from "../ui/Button";
import Modal from "../ui/Modal";
import SenhaInput from "../ui/SenhaInput";
import { useToast } from "../../hooks/useToast";
import { redefinirSenhaUsuario } from "../../services/usuarioService";
import { validarNovaSenha } from "../../utils/senha";

/** Administrador define uma nova senha para alguém. As sessões abertas dessa pessoa são encerradas. */
export default function RedefinirSenhaModal({ usuario, onClose }) {
  const toast = useToast();
  const [senha, setSenha] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [erros, setErros] = useState({});
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    setSenha("");
    setConfirmacao("");
    setErros({});
    setSalvando(false);
  }, [usuario]);

  if (!usuario) return null;

  const salvar = async (evento) => {
    evento.preventDefault();
    const encontrados = validarNovaSenha(senha, confirmacao);
    setErros(encontrados);
    if (Object.keys(encontrados).length > 0) return;
    setSalvando(true);
    try {
      await redefinirSenhaUsuario(usuario.id, senha);
      toast.success(usuario.nome, "Senha redefinida");
      onClose();
    } catch (erro) {
      setErros({ senha: erro.campos?.[0]?.mensagem ?? erro.mensagem });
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
      title="Redefinir senha"
      description={`Nova senha de ${usuario.nome}. As sessões abertas dessa pessoa serão encerradas.`}
      footer={
        <>
          <Button onClick={onClose} disabled={salvando}>Cancelar</Button>
          <Button type="submit" form="form-redefinir" variant="primary" loading={salvando}>Redefinir senha</Button>
        </>
      }
    >
      <form id="form-redefinir" onSubmit={salvar} noValidate className="space-y-5">
        <SenhaInput label="Nova senha" required autoComplete="new-password" value={senha} onChange={(e) => { setSenha(e.target.value); setErros({}); }} error={erros.senha} hint="Mínimo de 8 caracteres." data-autofocus />
        <SenhaInput label="Confirmar nova senha" required autoComplete="new-password" value={confirmacao} onChange={(e) => { setConfirmacao(e.target.value); setErros({}); }} error={erros.confirmacao} />
      </form>
    </Modal>
  );
}
