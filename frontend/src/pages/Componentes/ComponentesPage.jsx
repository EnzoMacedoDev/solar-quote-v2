import { useState } from "react";
import { Eye, FileText, MapPin, Pencil, Plus, Search, Trash2, User } from "lucide-react";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Card, { CardHeader } from "../../components/ui/Card";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import EmptyState from "../../components/ui/EmptyState";
import Input from "../../components/ui/Input";
import Modal from "../../components/ui/Modal";
import PageHeader from "../../components/ui/PageHeader";
import Select from "../../components/ui/Select";
import Spinner from "../../components/ui/Spinner";
import StatCard from "../../components/ui/StatCard";
import StatusBadge from "../../components/ui/StatusBadge";
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "../../components/ui/Table";
import { useToast } from "../../hooks/useToast";
import { formatarData, formatarKwh, formatarKwp, formatarMoeda, formatarWp } from "../../utils/formatadores";
import { ORDEM_STATUS, STATUS_ORCAMENTO } from "../../utils/statusOrcamento";

/**
 * Guia visual dos componentes (aparece só em desenvolvimento).
 * Os dados desta página são exemplos fixos para testar a aparência.
 */
export default function ComponentesPage() {
  const toast = useToast();
  const [modalAberto, setModalAberto] = useState(false);
  const [confirmacaoAberta, setConfirmacaoAberta] = useState(false);

  const simularExclusao = () => new Promise((resolve) => setTimeout(resolve, 1200)).then(() => toast.success("Orçamento de Maria Oliveira", "Orçamento excluído"));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Componentes"
        description="Guia visual dos componentes do sistema. Visível só em desenvolvimento; os dados são exemplos."
      />

      <Card>
        <CardHeader title="Botões" />
        <div className="flex flex-wrap items-center gap-3 p-5">
          <Button variant="primary" icon={Plus}>Novo orçamento</Button>
          <Button>Cancelar</Button>
          <Button variant="ghost" icon={Eye}>Visualizar</Button>
          <Button variant="danger" icon={Trash2}>Excluir</Button>
          <Button variant="danger-ghost" icon={Trash2}>Excluir</Button>
          <Button variant="primary" loading>Salvando</Button>
          <Button variant="ghost" icon={Pencil} aria-label="Editar" />
          <Button size="sm">Pequeno</Button>
          <Button size="lg" variant="primary">Grande</Button>
        </div>
      </Card>

      <Card>
        <CardHeader title="Campos de formulário" />
        <div className="grid gap-5 p-5 sm:grid-cols-2">
          <Input label="Nome do cliente" icon={User} placeholder="João da Silva" required />
          <Input label="Local da instalação" icon={MapPin} placeholder="Goiânia - GO" />
          <Input label="Mão de obra" prefix="R$" placeholder="0,00" inputMode="decimal" />
          <Input label="Potência" suffix="Wp" placeholder="550" inputMode="numeric" hint="Potência de um painel." />
          <Input label="Quantidade de painéis" defaultValue="0" error="Informe uma quantidade maior que zero." />
          <Select
            label="Painel"
            placeholder="Selecione um painel"
            options={[
              { value: "1", label: "MODULO BIFACIAL 132 CEL. N TYPE 615W CABO 1.2M TCL SOLAR" },
              { value: "2", label: "MODULO BIFACIAL 144 CEL N TYPE 585W BLACK FRAME" },
            ]}
          />
          <Input label="Pesquisar" icon={Search} placeholder="Buscar por cliente" className="sm:col-span-2" />
        </div>
      </Card>

      <Card>
        <CardHeader title="Status dos orçamentos e badges" />
        <div className="space-y-4 p-5">
          <div className="flex flex-wrap gap-2">
            {ORDEM_STATUS.map((status) => <StatusBadge key={status} status={status} />)}
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge tone="success">Ativo</Badge>
            <Badge>Inativo</Badge>
            <Badge tone="sol">Destaque</Badge>
            <Badge tone="brand">Marca</Badge>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Total de orçamentos" value="24" icon={FileText} tone="brand" />
        {ORDEM_STATUS.slice(3).map((status) => (
          <StatCard
            key={status}
            label={STATUS_ORCAMENTO[status].rotulo}
            value={status === "APROVADO" ? "9" : "3"}
            icon={STATUS_ORCAMENTO[status].icone}
            tone={STATUS_ORCAMENTO[status].tom}
          />
        ))}
        <StatCard label="Carregando" loading icon={FileText} />
      </div>

      <Card>
        <CardHeader
          title="Tabela"
          description="Exemplo com dados fictícios"
          actions={<Button size="sm" variant="primary" icon={Plus}>Novo</Button>}
        />
        <Table>
          <TableHead>
            <TableRow>
              <TableHeaderCell>Cliente</TableHeaderCell>
              <TableHeaderCell>Data</TableHeaderCell>
              <TableHeaderCell align="right">Potência</TableHeaderCell>
              <TableHeaderCell align="right">Valor</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell align="right">Ações</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {[
              ["Maria Oliveira", "2026-12-10T10:00:00Z", 5.535, 18900, "APROVADO"],
              ["Carlos Souza", "2026-12-12T10:00:00Z", 4.95, 15400, "AGUARDANDO_RETORNO"],
              ["Ana Lima", "2026-12-13T10:00:00Z", 6.435, 21750, "EM_ELABORACAO"],
            ].map(([cliente, data, kwp, valor, status]) => (
              <TableRow key={cliente}>
                <TableCell className="font-medium text-slate-900">{cliente}</TableCell>
                <TableCell>{formatarData(data)}</TableCell>
                <TableCell align="right">{formatarKwp(kwp)}</TableCell>
                <TableCell align="right">{formatarMoeda(valor)}</TableCell>
                <TableCell><StatusBadge status={status} /></TableCell>
                <TableCell align="right">
                  <div className="flex justify-end gap-1">
                    <Button size="sm" variant="ghost" icon={Eye} aria-label="Visualizar" />
                    <Button size="sm" variant="ghost" icon={Pencil} aria-label="Editar" />
                    <Button size="sm" variant="danger-ghost" icon={Trash2} aria-label="Excluir" />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <Card>
        <CardHeader title="Modais, confirmação e notificações" />
        <div className="flex flex-wrap gap-3 p-5">
          <Button onClick={() => setModalAberto(true)}>Abrir modal grande</Button>
          <Button variant="danger-ghost" onClick={() => setConfirmacaoAberta(true)}>Abrir confirmação</Button>
          <Button onClick={() => toast.success("Maria Oliveira", "Orçamento salvo")}>Toast de sucesso</Button>
          <Button onClick={() => toast.error("Verifique a conexão e tente novamente.", "Não foi possível salvar")}>
            Toast de erro
          </Button>
          <Button onClick={() => toast.info("Os resultados foram atualizados.")}>Toast informativo</Button>
        </div>
      </Card>

      <Card>
        <CardHeader title="Formatadores" description="Regras oficiais de exibição" />
        <dl className="grid gap-x-6 gap-y-3 p-5 text-sm sm:grid-cols-2">
          {[
            ["9 × 550 Wp", formatarWp(4950)],
            ["4950 ÷ 1000", formatarKwp(4.95)],
            ["4,950 × 127", formatarKwh(628.65)],
            ["5,535 × 127 (702,945)", formatarKwh(702.945)],
            ["6,435 × 127 (817,245)", formatarKwh(817.245)],
            ["Moeda", formatarMoeda(1234.5)],
          ].map(([rotulo, valor]) => (
            <div key={rotulo} className="flex justify-between border-b border-slate-100 pb-2">
              <dt className="text-slate-500">{rotulo}</dt>
              <dd className="font-medium text-slate-900">{valor}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card>
        <CardHeader title="Estado vazio e carregamento" />
        <div className="grid sm:grid-cols-2">
          <EmptyState icon={FileText} title="Nenhum orçamento encontrado" description="Ajuste a pesquisa ou o filtro de status." />
          <div className="flex items-center justify-center py-10"><Spinner className="size-6" /></div>
        </div>
      </Card>

      <Modal
        open={modalAberto}
        onClose={() => setModalAberto(false)}
        title="Novo orçamento"
        description="Exemplo do modal grande com duas áreas"
        icon={FileText}
        size="xl"
        padded={false}
        footer={
          <>
            <Button onClick={() => setModalAberto(false)}>Cancelar</Button>
            <Button variant="primary" onClick={() => setModalAberto(false)}>Gerar orçamento</Button>
          </>
        }
      >
        <div className="grid lg:grid-cols-[1fr_320px]">
          <div className="grid gap-5 p-6 sm:grid-cols-2">
            <Input label="Nome do cliente" icon={User} placeholder="João da Silva" required data-autofocus />
            <Input label="Local da instalação" icon={MapPin} placeholder="Goiânia - GO" />
            <Select label="Painel" placeholder="Selecione um painel" options={[]} />
            <Input label="Quantidade de painéis" placeholder="10" inputMode="numeric" />
          </div>
          <aside className="border-t border-slate-100 bg-slate-50 p-6 lg:border-t-0 lg:border-l">
            <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">Resumo</p>
            <div className="mt-4 rounded-xl bg-brand-950 p-5 text-white">
              <p className="text-sm text-brand-200">Valor total</p>
              <p className="mt-1 text-2xl font-semibold">{formatarMoeda(0)}</p>
            </div>
          </aside>
        </div>
      </Modal>

      <ConfirmDialog
        open={confirmacaoAberta}
        onClose={() => setConfirmacaoAberta(false)}
        onConfirm={simularExclusao}
        title="Excluir orçamento"
        message="O orçamento de Maria Oliveira será excluído. Esta ação não pode ser desfeita pela tela."
        confirmLabel="Excluir"
      />
    </div>
  );
}
