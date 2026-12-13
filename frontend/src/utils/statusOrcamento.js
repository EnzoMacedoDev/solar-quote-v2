import { CircleCheck, CircleX, Clock, PencilLine, Send } from "lucide-react";

/**
 * Status dos orçamentos. As chaves são as mesmas do enum do backend.
 * Cores próprias, separadas da cor da marca, para o status nunca parecer um botão.
 */
export const STATUS_ORCAMENTO = {
  EM_ELABORACAO: { rotulo: "Em elaboração", tom: "neutral", icone: PencilLine },
  ENVIADO: { rotulo: "Enviado ao cliente", tom: "info", icone: Send },
  AGUARDANDO_RETORNO: { rotulo: "Aguardando retorno", tom: "violet", icone: Clock },
  APROVADO: { rotulo: "Aprovado", tom: "success", icone: CircleCheck },
  RECUSADO: { rotulo: "Recusado", tom: "danger", icone: CircleX },
};

/** Ordem de exibição nos filtros e indicadores. */
export const ORDEM_STATUS = Object.keys(STATUS_ORCAMENTO);
