import { cn } from "../../utils/cn";

/**
 * Tabela padrão. Uso:
 * <Table>
 *   <TableHead><TableRow><TableHeaderCell>Cliente</TableHeaderCell></TableRow></TableHead>
 *   <TableBody><TableRow><TableCell>João</TableCell></TableRow></TableBody>
 * </Table>
 */
export function Table({ className, children }) {
  return (
    <div className={cn("overflow-x-auto", className)}>
      <table className="w-full border-collapse text-left text-sm">{children}</table>
    </div>
  );
}

export function TableHead({ children }) {
  return <thead className="border-b border-slate-200 bg-slate-50/70">{children}</thead>;
}

export function TableBody({ children }) {
  return <tbody className="divide-y divide-slate-100">{children}</tbody>;
}

export function TableRow({ className, children, ...props }) {
  return (
    <tr className={cn("transition-colors hover:bg-slate-50/60", className)} {...props}>
      {children}
    </tr>
  );
}

export function TableHeaderCell({ align = "left", className, children }) {
  return (
    <th
      scope="col"
      className={cn(
        "px-5 py-3 text-xs font-medium tracking-wide whitespace-nowrap text-slate-500 uppercase",
        align === "right" && "text-right",
        align === "center" && "text-center",
        className
      )}
    >
      {children}
    </th>
  );
}

export function TableCell({ align = "left", className, children }) {
  return (
    <td
      className={cn(
        "px-5 py-3.5 text-slate-700",
        align === "right" && "text-right",
        align === "center" && "text-center",
        className
      )}
    >
      {children}
    </td>
  );
}
