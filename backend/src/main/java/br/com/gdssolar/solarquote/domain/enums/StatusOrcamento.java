package br.com.gdssolar.solarquote.domain.enums;

/** Andamento comercial de um orçamento. Os nomes são gravados no banco. */
public enum StatusOrcamento {
    EM_ELABORACAO,
    ENVIADO,
    AGUARDANDO_RETORNO,
    APROVADO,
    RECUSADO
}
