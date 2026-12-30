import { useCallback, useEffect, useState } from "react";
import { Download, FileText, History, ListChecks, MessageCircle, Pencil, RefreshCw, SolarPanel, Trash2, User, Wallet } from "lucide-react";
import Button from "../ui/Button";
import { rotuloOferta } from "../../utils/oferta";
import Modal from "../ui/Modal";
import Select from "../ui/Select";
import { PageLoader } from "../ui/Spinner";
import StatusBadge from "../ui/StatusBadge";
import EnviarWhatsappModal from "./EnviarWhatsappModal";
import HistoricoStatus from "./HistoricoStatus";
import SecaoFormulario from "./SecaoFormulario";
import { usePdfOrcamento } from "../../hooks/usePdfOrcamento";
import { useToast } from "../../hooks/useToast";
import { alterarStatusOrcamento, buscarHistoricoOrcamento, buscarOrcamento } from "../../services/orcamentoService";
import { formatarData, formatarKwh, formatarKwp, formatarMoeda, formatarNumero, formatarWp } from "../../utils/formatadores";
import { formatarTelefone } from "../../utils/telefone";
import { ORDEM_STATUS, STATUS_ORCAMENTO } from "../../utils/statusOrcamento";

const OPCOES_STATUS = ORDEM_STATUS.map((s) => ({ value: s, label: STATUS_ORCAMENTO[s].rotulo }));

function Campo({ rotulo, children }) {
  return (
    <div>
      <dt className="text-xs text-slate-500">{rotulo}</dt>
      <dd className="mt-0.5 text-sm font-medium text-slate-900 tabular-nums">{children}</dd>
    </div>
  );
}

/**
 * Detalhes de um orçamento, troca de status e histórico.
 * orcamentoId = null → fechado.
 */
export default function OrcamentoDetalheModal({ orcamentoId, onClose, onEditar, onExcluir, onAlterado }) {
  const toast = useToast();
  const pdf = usePdfOrcamento();
  const [orcamento, setOrcamento] = useState(null);
  const [historico, setHistorico] = useState([]);
  const [erro, setErro] = useState(null);
  const [novoStatus, setNovoStatus] = useState("");
  const [salvandoStatus, setSalvandoStatus] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const carregar = useCallback(async () => {
    if (!orcamentoId) return;
    setErro(null);
    try {
      const [dados, registros] = await Promise.all([buscarOrcamento(orcamentoId), buscarHistoricoOrcamento(orcamentoId)]);
      setOrcamento(dados);
      setHistorico(registros);
      setNovoStatus(dados.status);
    } catch (e) {
      setErro(e.mensagem);
    }
  }, [orcamentoId]);

  useEffect(() => {
    setOrcamento(null);
    setHistorico([]);
    setEnviando(false);
    carregar();
  }, [carregar]);

  const mudarStatus = async (status) => {
    setSalvandoStatus(true);
    try {
      const atualizado = await alterarStatusOrcamento(orcamento.id, status);
      setOrcamento(atualizado);
      setNovoStatus(atualizado.status);
      setHistorico(await buscarHistoricoOrcamento(orcamento.id));
      toast.success(`${atualizado.codigo} agora está "${STATUS_ORCAMENTO[atualizado.status].rotulo}"`, "Status alterado");
      onAlterado?.();
    } catch (e) {
      toast.error(e.mensagem, "Não foi possível alterar o status");
    } finally {
      setSalvandoStatus(false);
    }
  };

  // o envio pelo WhatsApp já marca como enviado (dá para voltar atrás em "Alterar para")
  const aoEnviarWhatsapp = () => {
    setEnviando(false);
    if (orcamento.status === "NAO_ENVIADO") mudarStatus("ENVIADO");
  };

  let corpo;
  if (erro) {
    corpo = (
      <div className="py-10 text-center">
        <p className="text-sm text-red-600">{erro}</p>
        <Button className="mt-4" icon={RefreshCw} onClick={carregar}>Tentar novamente</Button>
      </div>
    );
  } else if (!orcamento) {
    corpo = <PageLoader texto="Carregando orçamento…" />;
  } else {
    const s = orcamento.sistema;
    corpo = (
      <div className="space-y-8">
        <div className="flex flex-col gap-4 rounded-xl bg-slate-50 p-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs text-slate-500">Status atual</p>
            <div className="mt-1"><StatusBadge status={orcamento.status} /></div>
          </div>
          <div className="flex items-end gap-2">
            <Select
              label="Alterar para"
              options={OPCOES_STATUS}
              value={novoStatus}
              onChange={(e) => setNovoStatus(e.target.value)}
              className="w-52"
            />
            <Button variant="primary" onClick={() => mudarStatus(novoStatus)} loading={salvandoStatus} disabled={novoStatus === orcamento.status}>
              Salvar
            </Button>
          </div>
        </div>

        <SecaoFormulario icon={User} titulo="Cliente">
          <dl className="grid gap-4 sm:grid-cols-2">
            <Campo rotulo="Nome">{orcamento.clienteNome}</Campo>
            <Campo rotulo="Local da instalação">{orcamento.localInstalacao}</Campo>
            {orcamento.telefone && (
              <Campo rotulo={orcamento.telefoneWhatsapp ? "Telefone (WhatsApp)" : "Telefone"}>{formatarTelefone(orcamento.telefone)}</Campo>
            )}
          </dl>
        </SecaoFormulario>

        <SecaoFormulario icon={SolarPanel} titulo="Sistema fotovoltaico" descricao="Dados do painel na data do orçamento.">
          <dl className="grid gap-4 sm:grid-cols-3">
            <Campo rotulo="Painel">{s.painelNome}</Campo>
            <Campo rotulo="Fabricante">{s.painelFabricante}</Campo>
            <Campo rotulo="Potência do painel">{formatarWp(s.painelPotenciaWp)}</Campo>
            <Campo rotulo="Quantidade">{formatarNumero(s.quantidadePaineis)} painéis</Campo>
            <Campo rotulo="Potência total">{formatarWp(s.potenciaTotalWp)}</Campo>
            <Campo rotulo="Potência do sistema">{formatarKwp(s.potenciaKwp)}</Campo>
            <Campo rotulo="Geração mensal estimada">{formatarKwh(s.geracaoMensalKwh)}</Campo>
          </dl>
        </SecaoFormulario>

        <SecaoFormulario icon={ListChecks} titulo="Itens adicionais">
          {orcamento.itens.length === 0 ? (
            <p className="text-sm text-slate-500">Nenhum item adicional.</p>
          ) : (
            <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
              {orcamento.itens.map((item) => (
                <li key={item.id} className="flex justify-between gap-4 px-4 py-2.5 text-sm">
                  <span className="text-slate-800">{item.descricao}</span>
                  <span className="shrink-0 font-medium text-slate-900 tabular-nums">
                    {formatarNumero(item.quantidade, Number.isInteger(Number(item.quantidade)) ? 0 : 2)} {item.unidade}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </SecaoFormulario>

        <SecaoFormulario icon={Wallet} titulo="Valores">
          <dl className="grid gap-4 sm:grid-cols-3">
            <Campo rotulo="Entrada">{formatarMoeda(orcamento.valorEntrada)}</Campo>
            <Campo rotulo="Na instalação">{formatarMoeda(orcamento.valorInstalacao)}</Campo>
            <Campo rotulo="Valor total"><span className="text-base text-brand-800">{formatarMoeda(orcamento.valorTotal)}</span></Campo>
          </dl>
          {orcamento.valorSemDesconto != null && (
            <p className="mt-4 rounded-lg bg-sol-50 px-3 py-2 text-sm text-slate-700">
              <span className="font-medium">{rotuloOferta(orcamento.nomeOferta)}:</span>{" "}
              de <span className="line-through">{formatarMoeda(orcamento.valorSemDesconto)}</span> por{" "}
              <span className="font-medium text-brand-800">{formatarMoeda(orcamento.valorTotal)}</span>
            </p>
          )}
        </SecaoFormulario>

        <SecaoFormulario icon={History} titulo="Histórico de status">
          <HistoricoStatus registros={historico} />
        </SecaoFormulario>
      </div>
    );
  }

  return (
    <>
      <Modal
        open={Boolean(orcamentoId)}
        onClose={onClose}
        preventClose={salvandoStatus}
        size="lg"
        icon={FileText}
        title={orcamento ? orcamento.codigo : "Orçamento"}
        description={
          orcamento
            ? `Criado em ${formatarData(orcamento.criadoEm)} por ${orcamento.criadoPorNome} · atualizado em ${formatarData(orcamento.atualizadoEm)}`
            : undefined
        }
        footer={
          orcamento && (
            <>
              <Button variant="danger-ghost" icon={Trash2} onClick={() => onExcluir(orcamento)} className="sm:mr-auto">
                Excluir
              </Button>
              <Button icon={Pencil} onClick={() => onEditar(orcamento)}>Editar</Button>
              <Button icon={Download} onClick={() => pdf.baixar(orcamento)} disabled={pdf.gerando !== null}>Baixar PDF</Button>
              {orcamento.telefone && orcamento.telefoneWhatsapp && (
                <Button icon={MessageCircle} onClick={() => setEnviando(true)}>WhatsApp</Button>
              )}
              <Button variant="primary" icon={FileText} onClick={() => pdf.visualizar(orcamento)} loading={pdf.gerando === orcamento.id}>
                Visualizar PDF
              </Button>
          </>
        )
      }
    >
      {corpo}
    </Modal>
    <EnviarWhatsappModal
      open={enviando && Boolean(orcamento)}
      orcamento={orcamento}
      onClose={() => setEnviando(false)}
      onEnviado={aoEnviarWhatsapp}
    />
    </>
  );
}
