import { useEffect, useId, useState } from "react";
import { CircleAlert, SolarPanel } from "lucide-react";
import Button from "../ui/Button";
import Input from "../ui/Input";
import Modal from "../ui/Modal";
import { useToast } from "../../hooks/useToast";
import { atualizarPainel, criarPainel } from "../../services/painelService";
import { decimalParaCampo, lerDecimal } from "../../utils/numeros";

const VAZIO = { nome: "", fabricante: "", potenciaWp: "", preco: "" };

function camposDoPainel(painel) {
  if (!painel) return VAZIO;
  return {
    nome: painel.nome,
    fabricante: painel.fabricante,
    potenciaWp: String(painel.potenciaWp),
    preco: decimalParaCampo(painel.preco),
  };
}

/** Mesmas regras do backend (PainelRequest). */
function validar(campos) {
  const erros = {};
  const nome = campos.nome.trim();
  const fabricante = campos.fabricante.trim();
  const potencia = lerDecimal(campos.potenciaWp);
  const preco = lerDecimal(campos.preco);

  if (!nome) erros.nome = "Informe o nome do painel.";
  else if (nome.length > 120) erros.nome = "O nome pode ter no máximo 120 caracteres.";

  if (!fabricante) erros.fabricante = "Informe o fabricante.";
  else if (fabricante.length > 80) erros.fabricante = "O fabricante pode ter no máximo 80 caracteres.";

  if (potencia === null) erros.potenciaWp = "Informe a potência.";
  else if (Number.isNaN(potencia) || !Number.isInteger(potencia)) erros.potenciaWp = "Use um número inteiro, ex.: 550.";
  else if (potencia <= 0) erros.potenciaWp = "A potência deve ser maior que zero.";
  else if (potencia > 2000) erros.potenciaWp = "A potência deve ser de no máximo 2.000 Wp.";

  if (preco === null) erros.preco = "Informe o preço.";
  else if (Number.isNaN(preco)) erros.preco = "Preço inválido. Ex.: 532,58";
  else if (preco < 0) erros.preco = "O preço não pode ser negativo.";
  else if (Math.round(preco * 100) !== Number((preco * 100).toFixed(4))) erros.preco = "Use no máximo 2 casas decimais.";

  return erros;
}

/**
 * Cadastro e edição de painel.
 * painel = null → novo painel · painel = {...} → edição
 */
export default function PainelFormModal({ open, painel, fabricantes = [], onClose, onSalvo }) {
  const toast = useToast();
  const listaFabricantesId = useId();
  const editando = Boolean(painel);

  const [campos, setCampos] = useState(VAZIO);
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState("");
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (open) {
      setCampos(camposDoPainel(painel));
      setErros({});
      setErroGeral("");
      setSalvando(false);
    }
  }, [open, painel]);

  const alterar = (campo) => (evento) => {
    setCampos((atual) => ({ ...atual, [campo]: evento.target.value }));
    setErros((atual) => ({ ...atual, [campo]: undefined }));
    setErroGeral("");
  };

  const salvar = async (evento) => {
    evento.preventDefault();
    const encontrados = validar(campos);
    setErros(encontrados);
    if (Object.keys(encontrados).length > 0) return;

    const dados = {
      nome: campos.nome.trim(),
      fabricante: campos.fabricante.trim(),
      potenciaWp: lerDecimal(campos.potenciaWp),
      preco: lerDecimal(campos.preco),
    };

    setSalvando(true);
    try {
      const salvo = editando ? await atualizarPainel(painel.id, dados) : await criarPainel(dados);
      toast.success(salvo.nome, editando ? "Painel atualizado" : "Painel cadastrado");
      onSalvo(salvo);
    } catch (erro) {
      if (erro.campos?.length) {
        setErros(Object.fromEntries(erro.campos.map((c) => [c.campo, c.mensagem])));
      }
      setErroGeral(erro.mensagem);
      setSalvando(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      preventClose={salvando}
      icon={SolarPanel}
      title={editando ? "Editar painel" : "Novo painel"}
      description={editando ? "Atualize os dados do painel." : "Cadastre um modelo para usar na calculadora e nos orçamentos."}
      footer={
        <>
          <Button onClick={onClose} disabled={salvando}>Cancelar</Button>
          <Button type="submit" form="form-painel" variant="primary" loading={salvando}>
            {editando ? "Salvar alterações" : "Cadastrar painel"}
          </Button>
        </>
      }
    >
      <form id="form-painel" onSubmit={salvar} noValidate className="grid gap-5 sm:grid-cols-2">
        {erroGeral && (
          <div role="alert" className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700 sm:col-span-2">
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
            {erroGeral}
          </div>
        )}

        <Input
          label="Nome"
          required
          placeholder="Astronergy 705 Wp"
          value={campos.nome}
          onChange={alterar("nome")}
          error={erros.nome}
          maxLength={120}
          className="sm:col-span-2"
          data-autofocus
        />
        <Input
          label="Fabricante"
          required
          placeholder="ASTRONERGY"
          value={campos.fabricante}
          onChange={alterar("fabricante")}
          error={erros.fabricante}
          maxLength={80}
          list={listaFabricantesId}
          autoComplete="off"
          className="sm:col-span-2"
        />
        <datalist id={listaFabricantesId}>
          {fabricantes.map((f) => <option key={f} value={f} />)}
        </datalist>
        <Input
          label="Potência"
          required
          suffix="Wp"
          inputMode="numeric"
          placeholder="550"
          value={campos.potenciaWp}
          onChange={alterar("potenciaWp")}
          error={erros.potenciaWp}
        />
        <Input
          label="Preço"
          required
          prefix="R$"
          inputMode="decimal"
          placeholder="0,00"
          value={campos.preco}
          onChange={alterar("preco")}
          error={erros.preco}
          hint="Informativo: não entra no cálculo de geração."
        />
      </form>
    </Modal>
  );
}
