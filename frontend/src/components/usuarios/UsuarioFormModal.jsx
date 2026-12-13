import { useEffect, useState } from "react";
import { CircleAlert, Mail, User, UserPlus } from "lucide-react";
import Button from "../ui/Button";
import Checkbox from "../ui/Checkbox";
import Input from "../ui/Input";
import Modal from "../ui/Modal";
import SenhaInput from "../ui/SenhaInput";
import { useToast } from "../../hooks/useToast";
import { atualizarUsuario, criarUsuario } from "../../services/usuarioService";
import { validarNovaSenha } from "../../utils/senha";

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Novo usuário (usuario = null) ou edição de nome, e-mail e perfil. */
export default function UsuarioFormModal({ open, usuario, souEu, onClose, onSalvo }) {
  const toast = useToast();
  const editando = Boolean(usuario);
  const [campos, setCampos] = useState({});
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState("");
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!open) return;
    setCampos({
      nome: usuario?.nome ?? "",
      email: usuario?.email ?? "",
      senha: "",
      confirmacao: "",
      administrador: usuario?.administrador ?? false,
    });
    setErros({});
    setErroGeral("");
    setSalvando(false);
  }, [open, usuario]);

  const alterar = (campo, valor) => {
    setCampos((atual) => ({ ...atual, [campo]: valor }));
    setErros((atual) => ({ ...atual, [campo]: undefined }));
    setErroGeral("");
  };

  const salvar = async (evento) => {
    evento.preventDefault();
    const encontrados = {};
    if (!campos.nome.trim()) encontrados.nome = "Informe o nome.";
    if (!campos.email.trim()) encontrados.email = "Informe o e-mail.";
    else if (!EMAIL_VALIDO.test(campos.email.trim())) encontrados.email = "Informe um e-mail válido.";
    if (!editando) Object.assign(encontrados, validarNovaSenha(campos.senha, campos.confirmacao));
    setErros(encontrados);
    if (Object.keys(encontrados).length > 0) return;

    setSalvando(true);
    try {
      const dados = { nome: campos.nome.trim(), email: campos.email.trim(), administrador: campos.administrador };
      const salvo = editando ? await atualizarUsuario(usuario.id, dados) : await criarUsuario({ ...dados, senha: campos.senha });
      toast.success(salvo.nome, editando ? "Usuário atualizado" : "Usuário cadastrado");
      onSalvo(salvo);
    } catch (erro) {
      if (erro.campos?.length) setErros(Object.fromEntries(erro.campos.map((c) => [c.campo, c.mensagem])));
      setErroGeral(erro.mensagem);
      setSalvando(false);
    }
  };

  if (!open) return null;

  return (
    <Modal
      open
      onClose={onClose}
      preventClose={salvando}
      icon={UserPlus}
      title={editando ? "Editar usuário" : "Novo usuário"}
      description={editando ? "Para trocar a senha, use \"Redefinir senha\"." : "A pessoa entra com este e-mail e senha."}
      footer={
        <>
          <Button onClick={onClose} disabled={salvando}>Cancelar</Button>
          <Button type="submit" form="form-usuario" variant="primary" loading={salvando}>
            {editando ? "Salvar alterações" : "Cadastrar usuário"}
          </Button>
        </>
      }
    >
      <form id="form-usuario" onSubmit={salvar} noValidate className="space-y-5">
        {erroGeral && (
          <div role="alert" className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
            {erroGeral}
          </div>
        )}
        <Input label="Nome" required icon={User} value={campos.nome ?? ""} onChange={(e) => alterar("nome", e.target.value)} error={erros.nome} maxLength={120} data-autofocus />
        <Input label="E-mail" required type="email" icon={Mail} autoComplete="off" value={campos.email ?? ""} onChange={(e) => alterar("email", e.target.value)} error={erros.email} maxLength={160} />
        {!editando && (
          <div className="grid gap-5 sm:grid-cols-2">
            <SenhaInput label="Senha" required autoComplete="new-password" value={campos.senha ?? ""} onChange={(e) => alterar("senha", e.target.value)} error={erros.senha} hint="Mínimo de 8 caracteres." />
            <SenhaInput label="Confirmar senha" required autoComplete="new-password" value={campos.confirmacao ?? ""} onChange={(e) => alterar("confirmacao", e.target.value)} error={erros.confirmacao} />
          </div>
        )}
        <Checkbox
          label="Administrador"
          description={souEu && usuario?.administrador ? "Você não pode remover o seu próprio perfil de administrador." : "Pode cadastrar usuários, desativar e redefinir senhas. Não vê orçamentos de outras pessoas."}
          checked={Boolean(campos.administrador)}
          onChange={(valor) => alterar("administrador", valor)}
          disabled={souEu && usuario?.administrador}
        />
      </form>
    </Modal>
  );
}
