import Badge from "../ui/Badge";
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "../ui/Table";
import { formatarData, formatarMoeda, formatarWp } from "../../utils/formatadores";
import { cn } from "../../utils/cn";
import PainelAcoes from "./PainelAcoes";

function SituacaoBadge({ ativo }) {
  return <Badge tone={ativo ? "success" : "neutral"}>{ativo ? "Ativo" : "Inativo"}</Badge>;
}

/** Tabela no computador e cartões no celular. */
export default function PaineisTabela({ paineis, alterandoId, ...acoes }) {
  return (
    <>
      <Table className="hidden md:block">
        <TableHead>
          <TableRow>
            <TableHeaderCell>Nome</TableHeaderCell>
            <TableHeaderCell>Fabricante</TableHeaderCell>
            <TableHeaderCell align="right">Potência</TableHeaderCell>
            <TableHeaderCell align="right">Preço</TableHeaderCell>
            <TableHeaderCell>Situação</TableHeaderCell>
            <TableHeaderCell>Cadastro</TableHeaderCell>
            <TableHeaderCell align="right">Ações</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {paineis.map((painel) => (
            <TableRow key={painel.id} className={cn(!painel.ativo && "text-slate-400")}>
              <TableCell className={cn("font-medium", painel.ativo ? "text-slate-900" : "text-slate-500")}>
                {painel.nome}
              </TableCell>
              <TableCell>{painel.fabricante}</TableCell>
              <TableCell align="right" className="tabular-nums">{formatarWp(painel.potenciaWp)}</TableCell>
              <TableCell align="right" className="tabular-nums">{formatarMoeda(painel.preco)}</TableCell>
              <TableCell><SituacaoBadge ativo={painel.ativo} /></TableCell>
              <TableCell className="tabular-nums">{formatarData(painel.criadoEm)}</TableCell>
              <TableCell align="right" className="py-2">
                <PainelAcoes painel={painel} alterando={alterandoId === painel.id} {...acoes} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <ul className="divide-y divide-slate-100 md:hidden">
        {paineis.map((painel) => (
          <li key={painel.id} className="px-4 py-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className={cn("font-medium", painel.ativo ? "text-slate-900" : "text-slate-500")}>{painel.nome}</p>
                <p className="text-sm text-slate-500">{painel.fabricante}</p>
              </div>
              <SituacaoBadge ativo={painel.ativo} />
            </div>
            <div className="mt-2 flex gap-4 text-sm text-slate-700 tabular-nums">
              <span>{formatarWp(painel.potenciaWp)}</span>
              <span>{formatarMoeda(painel.preco)}</span>
            </div>
            <div className="-mr-2 mt-2">
              <PainelAcoes painel={painel} alterando={alterandoId === painel.id} {...acoes} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
