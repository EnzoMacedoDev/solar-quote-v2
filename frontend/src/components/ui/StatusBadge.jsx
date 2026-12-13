import { STATUS_ORCAMENTO } from "../../utils/statusOrcamento";
import Badge from "./Badge";

/** Badge do status de um orçamento (ex.: status="APROVADO"). */
export default function StatusBadge({ status }) {
  const config = STATUS_ORCAMENTO[status];
  if (!config) return <Badge>{status}</Badge>;
  return (
    <Badge tone={config.tom} icon={config.icone}>
      {config.rotulo}
    </Badge>
  );
}
