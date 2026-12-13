import { useCallback, useEffect, useState } from "react";
import { KeyRound, Pencil, Plus, Power, PowerOff, RefreshCw, TriangleAlert } from "lucide-react";
import RedefinirSenhaModal from "../../components/usuarios/RedefinirSenhaModal";
import UsuarioFormModal from "../../components/usuarios/UsuarioFormModal";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import EmptyState from "../../components/ui/EmptyState";
import PageHeader from "../../components/ui/PageHeader";
import { PageLoader } from "../../components/ui/Spinner";
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "../../components/ui/Table";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../hooks/useToast";
import { alterarSituacaoUsuario, listarUsuarios } from "../../services/usuarioService";
import { formatarData } from "../../utils/formatadores";
import { cn } from "../../utils/cn";

/** Gestão de usuários (somente administradores). */
export default function UsuariosPage() {
  const toast = useToast();
  const { usuario: eu } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [formulario, setFormulario] = useState(null); // null fechado · {} novo · { usuario } edição
  const [redefinindo, setRedefinindo] = useState(null);
  const [desativando, setDesativando] = useState(null);
  const [alterandoId, setAlterandoId] = useState(null);

  const carregar = useCallback(async () => {
    setErro(null);
    try {
      setUsuarios(await listarUsuarios());
    } catch (e) {
      setErro(e.mensagem);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const mudarSituacao = async (usuario, ativo) => {
    setAlterandoId(usuario.id);
    try {
      const atualizado = await alterarSituacaoUsuario(usuario.id, ativo);
      setUsuarios((lista) => lista.map((u) => (u.id === atualizado.id ? atualizado : u)));
      toast.success(atualizado.nome, ativo ? "Usuário ativado" : "Usuário desativado");
    } catch (e) {
      toast.error(e.mensagem, "Não foi possível alterar o usuário");
      throw e;
    } finally {
      setAlterandoId(null);
    }
  };

  let conteudo;
  if (carregando) conteudo = <PageLoader texto="Carregando usuários…" />;
  else if (erro) {
    conteudo = (
      <EmptyState icon={TriangleAlert} title="Não foi possível carregar os usuários" description={erro}
        action={<Button icon={RefreshCw} onClick={carregar}>Tentar novamente</Button>} />
    );
  } else {
    conteudo = (
      <Table>
        <TableHead>
          <TableRow>
            <TableHeaderCell>Usuário</TableHeaderCell>
            <TableHeaderCell>Perfil</TableHeaderCell>
            <TableHeaderCell>Situação</TableHeaderCell>
            <TableHeaderCell>Cadastro</TableHeaderCell>
            <TableHeaderCell align="right">Ações</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {usuarios.map((u) => {
            const souEu = u.id === eu?.id;
            return (
              <TableRow key={u.id}>
                <TableCell>
                  <p className={cn("font-medium", u.ativo ? "text-slate-900" : "text-slate-400")}>
                    {u.nome} {souEu && <span className="text-xs font-normal text-slate-500">(você)</span>}
                  </p>
                  <p className="text-xs text-slate-500">{u.email}</p>
                </TableCell>
                <TableCell>{u.administrador ? <Badge tone="brand">Administrador</Badge> : <Badge>Usuário</Badge>}</TableCell>
                <TableCell>{u.ativo ? <Badge tone="success">Ativo</Badge> : <Badge>Inativo</Badge>}</TableCell>
                <TableCell className="tabular-nums">{formatarData(u.criadoEm)}</TableCell>
                <TableCell align="right" className="py-2">
                  <div className="flex justify-end gap-1">
                    <Button size="sm" variant="ghost" icon={Pencil} onClick={() => setFormulario({ usuario: u })} aria-label={`Editar ${u.nome}`} title="Editar" />
                    <Button size="sm" variant="ghost" icon={KeyRound} onClick={() => setRedefinindo(u)} aria-label={`Redefinir senha de ${u.nome}`} title="Redefinir senha" />
                    {souEu && <span className="w-[6.5rem]" aria-hidden />}
                    {!souEu && (
                      <Button
                        size="sm"
                        variant="ghost"
                        icon={u.ativo ? PowerOff : Power}
                        loading={alterandoId === u.id}
                        onClick={() => (u.ativo ? setDesativando(u) : mudarSituacao(u, true).catch(() => {}))}
                        className="w-[6.5rem]"
                      >
                        {u.ativo ? "Desativar" : "Ativar"}
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    );
  }

  return (
    <>
      <PageHeader
        title="Usuários"
        description="Quem acessa o SolarQuote. Cada usuário vê apenas os próprios orçamentos."
        actions={<Button variant="primary" icon={Plus} onClick={() => setFormulario({})}>Novo usuário</Button>}
      />
      <Card className="overflow-hidden">{conteudo}</Card>

      <UsuarioFormModal
        open={Boolean(formulario)}
        usuario={formulario?.usuario ?? null}
        souEu={formulario?.usuario?.id === eu?.id}
        onClose={() => setFormulario(null)}
        onSalvo={() => {
          setFormulario(null);
          carregar();
        }}
      />
      <RedefinirSenhaModal usuario={redefinindo} onClose={() => setRedefinindo(null)} />
      <ConfirmDialog
        open={Boolean(desativando)}
        onClose={() => setDesativando(null)}
        onConfirm={() => mudarSituacao(desativando, false)}
        variant="danger"
        title="Desativar usuário"
        confirmLabel="Desativar"
        message={desativando && `${desativando.nome} perde o acesso imediatamente. Os orçamentos dessa pessoa ficam guardados e ela volta a vê-los se for reativada.`}
      />
    </>
  );
}
