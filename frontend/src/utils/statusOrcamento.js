import { CircleCheck, CircleX, Clock, Send } from "lucide-react";

/**
 * Status dos orçamentos. As chaves são as mesmas do enum do backend.
 * Cores próprias, separadas da cor da marca, para o status nunca parecer um botão.
 */
export const STATUS_ORCAMENTO = {
  NAO_ENVIADO: { rotulo: "Não enviado", tom: "neutral", icone: Clock },
  ENVIADO: { rotulo: "Enviado ao cliente", tom: "info", icone: Send },
  APROVADO: { rotulo: "Aprovado", tom: "success", icone: CircleCheck },
  RECUSADO: { rotulo: "Recusado", tom: "danger", icone: CircleX },
};

/** Ordem de exibição nos filtros e indicadores. */
export const ORDEM_STATUS = Object.keys(STATUS_ORCAMENTO);
