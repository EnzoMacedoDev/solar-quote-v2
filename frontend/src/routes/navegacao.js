import { Calculator, FileText, LayoutDashboard, SolarPanel } from "lucide-react";

/** Itens do menu lateral. A ordem aqui é a ordem na sidebar. */
export const ITENS_NAVEGACAO = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/calculadora", label: "Calculadora solar", icon: Calculator },
  { to: "/orcamentos", label: "Orçamentos", icon: FileText },
  { to: "/paineis", label: "Painéis solares", icon: SolarPanel },
];

/** Páginas que não aparecem no menu principal, mas têm título no header. */
const OUTRAS_PAGINAS = [
  { to: "/usuarios", label: "Usuários" },
  { to: "/componentes", label: "Componentes" },
];

/** Nome da seção atual a partir da URL (usado no header). */
export function tituloDaRota(pathname) {
  const item = [...ITENS_NAVEGACAO, ...OUTRAS_PAGINAS].find((i) =>
    i.end ? pathname === i.to : pathname.startsWith(i.to)
  );
  return item?.label;
}
