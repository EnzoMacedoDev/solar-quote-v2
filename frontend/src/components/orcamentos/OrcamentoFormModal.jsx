import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { BadgePercent, CircleAlert, FileText, Gauge, Phone, SolarPanel, User, Wallet } from "lucide-react";
import QuantidadeInput from "../calculadora/QuantidadeInput";
import Checkbox from "../ui/Checkbox";
import SegmentedControl from "../ui/SegmentedControl";
import { TIPOS_OFERTA } from "../../utils/oferta";
import Button from "../ui/Button";
import Input from "../ui/Input";
import Modal from "../ui/Modal";
import Select from "../ui/Select";
import Spinner from "../ui/Spinner";
import CidadeInput from "./CidadeInput";
import ClienteInput from "./ClienteInput";
import ItensEditor from "./ItensEditor";
import ResumoOrcamento from "./ResumoOrcamento";
import SecaoFormulario from "./SecaoFormulario";
import { usePaineisAtivos } from "../../hooks/usePaineisAtivos";
import { useToast } from "../../hooks/useToast";
import { atualizarOrcamento, criarOrcamento } from "../../services/orcamentoService";
import { calcularDimensionamento } from "../../utils/dimensionamento";
import { formatarData, formatarKwh, formatarKwp, formatarWp } from "../../utils/formatadores";
import { formatarTelefone } from "../../utils/telefone";
import { formularioDoOrcamento, formularioVazio, montarPayload, validarOrcamento } from "../../utils/orcamentoForm";

function Medida({ rotulo, valor }) {
  return (
    <div className="rounded-lg bg-slate-50 px-3 py-2.5">
      <p className="text-xs text-slate-500">{rotulo}</p>
      <p className="mt-0.5 text-sm font-semibold text-slate-900 tabular-nums">{valor}</p>
    </div>
  );
}

/** Painel do orçamento como estava na data em que foi criado (edição). */
function painelDaEpoca(orcamento) {
  if (!orcamento) return null;
  const s = orcamento.sistema;
  return { id: s.painelId, nome: s.painelNome, fabricante: s.painelFabricante, potenciaWp: s.painelPotenciaWp, daEpoca: true };
}

/**
 * Formulário de orçamento (modal grande com resumo ao lado).
 * - orcamento: orçamento completo para editar (sem ele, cria um novo)
 * - inicial: valores para preencher um novo (ex.: { painelId, quantidadePaineis } vindos da calculadora)
 */
function FormularioOrcamento({ orcamento, inicial, onClose, onSalvo }) {
  const toast = useToast();
  const editando = Boolean(orcamento);
  const { paineis, carregando: carregandoPaineis, erro: erroPaineis } = usePaineisAtivos();
  const [form, setForm] = useState(() => (editando ? formularioDoOrcamento(orcamento) : formularioVazio(inicial)));
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState("");
  const [salvando, setSalvando] = useState(false);

  // Mantendo o painel original, valem os dados da época (mesmo que o cadastro tenha mudado).
  const original = painelDaEpoca(orcamento);
  const painel =
    original && String(form.painelId) === String(original.id)
      ? original
      : paineis.find((p) => String(p.id) === String(form.painelId)) ?? null;
  const dimensionamento = useMemo(
    () => (painel ? calcularDimensionamento(form.quantidadePaineis, painel.potenciaWp) : null),
    [painel, form.quantidadePaineis]
  );
  const opcoesPaineis = useMemo(() => {
    const opcoes = paineis.map((p) => ({ value: String(p.id), label: p.nome }));
    if (original && !paineis.some((p) => p.id === original.id)) {
      opcoes.unshift({ value: String(original.id), label: `${original.nome} (inativo, dados da época)` });
    }
    return opcoes;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paineis, original?.id]);

  const alterar = (campo, valor) => {
    setForm((atual) => ({ ...atual, [campo]: valor }));
    setErros((atual) => ({ ...atual, [campo]: undefined }));
    setErroGeral("");
  };

  const alterarItens = (itens) => {
    setForm((atual) => ({ ...atual, itens }));
    setErros((atual) => Object.fromEntries(Object.entries(atual).filter(([k]) => !k.startsWith("itens["))));
  };

  const salvar = async (evento) => {
    evento.preventDefault();
    const encontrados = validarOrcamento(form);
    setErros(encontrados);
    if (Object.keys(encontrados).length > 0) {
      setErroGeral("Confira os campos destacados.");
      return;
    }

    setSalvando(true);
    try {
      const payload = montarPayload(form);
      const salvo = editando ? await atualizarOrcamento(orcamento.id, payload) : await criarOrcamento(payload);
      toast.success(`${salvo.codigo} · ${salvo.clienteNome}`, editando ? "Orçamento atualizado" : "Orçamento criado");
      onSalvo(salvo);
    } catch (erro) {
      if (erro.campos?.length) setErros(Object.fromEntries(erro.campos.map((c) => [c.campo, c.mensagem])));
      setErroGeral(erro.mensagem);
      setSalvando(false);
    }
  };

  let camposPainel;
  if (carregandoPaineis) {
    camposPainel = <div className="flex items-center gap-2 text-sm text-slate-500"><Spinner className="size-4" /> Carregando painéis…</div>;
  } else if (erroPaineis) {
    camposPainel = <p className="text-sm text-red-600">Não foi possível carregar os painéis: {erroPaineis}</p>;
  } else if (opcoesPaineis.length === 0) {
    camposPainel = (
      <p className="text-sm text-slate-600">
        Nenhum painel ativo. <Link to="/paineis" className="font-medium text-brand-700 underline">Cadastre ou ative um painel</Link> para criar orçamentos.
      </p>
    );
  } else {
    camposPainel = (
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="Painel"
          required
          placeholder="Selecione um painel"
          options={opcoesPaineis}
          value={painel ? String(form.painelId) : ""}
          onChange={(e) => alterar("painelId", e.target.value)}
          error={erros.painelId}
          hint={
            painel
              ? `${painel.fabricante} · ${formatarWp(painel.potenciaWp)}${painel.daEpoca ? " · dados da data do orçamento" : ""}`
              : undefined
          }
        />
        <QuantidadeInput
          label="Quantidade de painéis"
          required
          value={form.quantidadePaineis}
          onChange={(valor) => alterar("quantidadePaineis", valor)}
          error={erros.quantidadePaineis}
        />
      </div>
    );
  }

  return (
    <Modal
      open
      onClose={onClose}
      preventClose={salvando}
      size="full"
      padded={false}
      icon={FileText}
      title={editando ? `Editar orçamento ${orcamento.codigo}` : "Novo orçamento"}
      description={editando ? `Criado em ${formatarData(orcamento.criadoEm)} por ${orcamento.criadoPorNome}.` : "Preencha os dados para criar uma nova proposta."}
      footer={
        <>
          <Button onClick={onClose} disabled={salvando}>Cancelar</Button>
          <Button type="submit" form="form-orcamento" variant="primary" loading={salvando}>
            {editando ? "Salvar alterações" : "Gerar orçamento"}
          </Button>
        </>
      }
    >
      <div className="grid lg:grid-cols-[minmax(0,1fr)_340px]">
        <form id="form-orcamento" onSubmit={salvar} noValidate className="space-y-8 p-6">
          {erroGeral && (
            <div role="alert" className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
              <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
              {erroGeral}
            </div>
          )}

          <SecaoFormulario icon={User} titulo="Cliente" descricao="Quem recebe a proposta e onde será a instalação.">
            <div className="grid gap-4 sm:grid-cols-2">
              <ClienteInput value={form.clienteNome} onChange={(v) => alterar("clienteNome", v)} error={erros.clienteNome} data-autofocus />
              <CidadeInput value={form.localInstalacao} onChange={(v) => alterar("localInstalacao", v)} error={erros.localInstalacao} />
              <Input
                label="Telefone"
                type="tel"
                icon={Phone}
                autoComplete="off"
                placeholder="(62) 99999-8888"
                hint="Opcional. Informe o DDD."
                maxLength={20}
                value={form.telefone}
                onChange={(e) => alterar("telefone", e.target.value)}
                onBlur={() => alterar("telefone", formatarTelefone(form.telefone))}
                error={erros.telefone}
              />
              {form.telefone.trim() && (
                <div className="sm:pt-[26px]">
                  <Checkbox
                    label="Este número é WhatsApp"
                    checked={form.telefoneWhatsapp}
                    onChange={(marcado) => alterar("telefoneWhatsapp", marcado)}
                  />
                </div>
              )}
            </div>
          </SecaoFormulario>

          <SecaoFormulario icon={SolarPanel} titulo="Sistema solar" descricao="Somente painéis ativos aparecem na lista.">
            {camposPainel}
          </SecaoFormulario>

          <SecaoFormulario icon={Gauge} titulo="Dimensionamento" descricao="Calculado automaticamente com a regra da calculadora solar.">
            <div className="grid gap-3 sm:grid-cols-3">
              <Medida rotulo="Potência total" valor={dimensionamento ? formatarWp(dimensionamento.potenciaTotalWp) : "—"} />
              <Medida rotulo="Potência do sistema" valor={dimensionamento ? formatarKwp(dimensionamento.potenciaKwp) : "—"} />
              <Medida rotulo="Geração mensal" valor={dimensionamento ? formatarKwh(dimensionamento.geracaoMensalKwh) : "—"} />
            </div>
          </SecaoFormulario>

          <ItensEditor itens={form.itens} onChange={alterarItens} erros={erros} />

          <SecaoFormulario icon={Wallet} titulo="Valores" descricao="Informados manualmente. Entrada e valor na instalação são opcionais.">
            <div className="grid gap-4 sm:grid-cols-3">
              <Input label="Entrada" prefix="R$" inputMode="decimal" placeholder="0,00" value={form.valorEntrada} onChange={(e) => alterar("valorEntrada", e.target.value)} error={erros.valorEntrada} />
              <Input label="Na instalação" prefix="R$" inputMode="decimal" placeholder="0,00" value={form.valorInstalacao} onChange={(e) => alterar("valorInstalacao", e.target.value)} error={erros.valorInstalacao} />
              <Input label="Valor total" required prefix="R$" inputMode="decimal" placeholder="0,00" value={form.valorTotal} onChange={(e) => alterar("valorTotal", e.target.value)} error={erros.valorTotal} />
            </div>
          </SecaoFormulario>

          <SecaoFormulario icon={BadgePercent} titulo="Oferta no PDF" descricao="Opcional. Mostra no PDF “De R$ … / Por apenas R$ …”.">
            <div className="space-y-4">
              <Checkbox
                label="Oferta especial"
                description="Marque para mostrar a faixa de oferta e o valor sem desconto no PDF."
                checked={form.temOferta}
                onChange={(marcado) => alterar("temOferta", marcado)}
              />
              {form.temOferta && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="mb-1.5 text-sm font-medium text-slate-700">Tipo da oferta</p>
                    <SegmentedControl label="Tipo da oferta" options={TIPOS_OFERTA} value={form.tipoOferta} onChange={(valor) => alterar("tipoOferta", valor)} />
                    {erros.tipoOferta && <p className="mt-1 text-xs text-red-600">{erros.tipoOferta}</p>}
                  </div>
                  <Input label="Valor sem desconto (De)" required prefix="R$" inputMode="decimal" placeholder="Ex.: 49.572,00" hint="Precisa ser maior que o valor total." value={form.valorSemDesconto} onChange={(e) => alterar("valorSemDesconto", e.target.value)} error={erros.valorSemDesconto} />
                </div>
              )}
            </div>
          </SecaoFormulario>
        </form>

        <aside className="border-t border-slate-100 bg-slate-50 p-6 lg:border-t-0 lg:border-l">
          <div className="lg:sticky lg:top-6">
            <ResumoOrcamento formulario={form} painel={painel} dimensionamento={dimensionamento} />
          </div>
        </aside>
      </div>
    </Modal>
  );
}

/** Só monta o formulário quando aberto: cada abertura começa limpa. */
export default function OrcamentoFormModal({ open, ...props }) {
  if (!open) return null;
  return <FormularioOrcamento {...props} />;
}
