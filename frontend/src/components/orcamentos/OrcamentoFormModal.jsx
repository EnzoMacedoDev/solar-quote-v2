import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CircleAlert, FileText, Gauge, MapPin, SolarPanel, User, Wallet } from "lucide-react";
import QuantidadeInput from "../calculadora/QuantidadeInput";
import Button from "../ui/Button";
import Input from "../ui/Input";
import Modal from "../ui/Modal";
import Select from "../ui/Select";
import Spinner from "../ui/Spinner";
import ClienteInput from "./ClienteInput";
import ItensEditor from "./ItensEditor";
import ResumoOrcamento from "./ResumoOrcamento";
import SecaoFormulario from "./SecaoFormulario";
import { usePaineisAtivos } from "../../hooks/usePaineisAtivos";
import { useToast } from "../../hooks/useToast";
import { criarOrcamento } from "../../services/orcamentoService";
import { calcularDimensionamento } from "../../utils/dimensionamento";
import { formatarKwh, formatarKwp, formatarWp } from "../../utils/formatadores";
import { formularioVazio, montarPayload, validarOrcamento } from "../../utils/orcamentoForm";

function Medida({ rotulo, valor }) {
  return (
    <div className="rounded-lg bg-slate-50 px-3 py-2.5">
      <p className="text-xs text-slate-500">{rotulo}</p>
      <p className="mt-0.5 text-sm font-semibold text-slate-900 tabular-nums">{valor}</p>
    </div>
  );
}

/**
 * Formulário de novo orçamento (modal grande com resumo ao lado).
 * inicial: valores para preencher (ex.: { painelId, quantidadePaineis } vindos da calculadora)
 */
function FormularioOrcamento({ inicial, onClose, onSalvo }) {
  const toast = useToast();
  const { paineis, carregando: carregandoPaineis, erro: erroPaineis } = usePaineisAtivos();
  const [form, setForm] = useState(() => formularioVazio(inicial));
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState("");
  const [salvando, setSalvando] = useState(false);

  const painel = paineis.find((p) => String(p.id) === String(form.painelId)) ?? null;
  const dimensionamento = useMemo(
    () => (painel ? calcularDimensionamento(form.quantidadePaineis, painel.potenciaWp) : null),
    [painel, form.quantidadePaineis]
  );
  const opcoesPaineis = useMemo(() => paineis.map((p) => ({ value: String(p.id), label: p.nome })), [paineis]);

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
      const salvo = await criarOrcamento(montarPayload(form));
      toast.success(`${salvo.codigo} · ${salvo.clienteNome}`, "Orçamento criado");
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
  } else if (paineis.length === 0) {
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
          hint={painel ? `${painel.fabricante} · ${formatarWp(painel.potenciaWp)}` : undefined}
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
      title="Novo orçamento"
      description="Preencha os dados para criar uma nova proposta."
      footer={
        <>
          <Button onClick={onClose} disabled={salvando}>Cancelar</Button>
          <Button type="submit" form="form-orcamento" variant="primary" loading={salvando}>Gerar orçamento</Button>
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
              <Input
                label="Local da instalação"
                required
                icon={MapPin}
                placeholder="Goiânia - GO"
                value={form.localInstalacao}
                onChange={(e) => alterar("localInstalacao", e.target.value)}
                error={erros.localInstalacao}
                maxLength={150}
              />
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
