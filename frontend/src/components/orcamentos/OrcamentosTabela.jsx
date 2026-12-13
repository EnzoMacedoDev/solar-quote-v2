import StatusBadge from "../ui/StatusBadge";
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "../ui/Table";
import { formatarData, formatarKwp, formatarMoeda } from "../../utils/formatadores";

/** Tabela no computador e cartões no celular. acoes(orcamento) desenha os botões de cada linha. */
export default function OrcamentosTabela({ orcamentos, acoes }) {
  return (
    <>
      <Table className="hidden md:block">
        <TableHead>
          <TableRow>
            <TableHeaderCell>Cliente</TableHeaderCell>
            <TableHeaderCell>Criado em</TableHeaderCell>
            <TableHeaderCell align="right">Potência</TableHeaderCell>
            <TableHeaderCell align="right">Valor</TableHeaderCell>
            <TableHeaderCell>Status</TableHeaderCell>
            {acoes && <TableHeaderCell align="right">Ações</TableHeaderCell>}
          </TableRow>
        </TableHead>
        <TableBody>
          {orcamentos.map((o) => (
            <TableRow key={o.id}>
              <TableCell>
                <p className="font-medium text-slate-900">{o.clienteNome}</p>
                <p className="text-xs text-slate-500">{o.codigo} · {o.localInstalacao}</p>
              </TableCell>
              <TableCell className="tabular-nums">{formatarData(o.criadoEm)}</TableCell>
              <TableCell align="right">
                <p className="tabular-nums">{formatarKwp(o.potenciaKwp)}</p>
                <p className="text-xs text-slate-500">{o.quantidadePaineis} × {o.painelNome}</p>
              </TableCell>
              <TableCell align="right" className="font-medium text-slate-900 tabular-nums">{formatarMoeda(o.valorTotal)}</TableCell>
              <TableCell><StatusBadge status={o.status} /></TableCell>
              {acoes && <TableCell align="right" className="py-2">{acoes(o)}</TableCell>}
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <ul className="divide-y divide-slate-100 md:hidden">
        {orcamentos.map((o) => (
          <li key={o.id} className="px-4 py-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-medium text-slate-900">{o.clienteNome}</p>
                <p className="text-xs text-slate-500">{o.codigo} · {formatarData(o.criadoEm)}</p>
              </div>
              <StatusBadge status={o.status} />
            </div>
            <div className="mt-2 flex flex-wrap gap-x-4 text-sm text-slate-700 tabular-nums">
              <span>{formatarKwp(o.potenciaKwp)}</span>
              <span className="font-medium text-slate-900">{formatarMoeda(o.valorTotal)}</span>
            </div>
            {acoes && <div className="-mr-2 mt-2 flex justify-end">{acoes(o)}</div>}
          </li>
        ))}
      </ul>
    </>
  );
}
