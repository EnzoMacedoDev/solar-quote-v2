-- =============================================================
-- Oferta no orçamento (modelo de PDF "De R$ X / Por apenas R$ Y").
-- Os dois campos são opcionais. Sem valor_sem_desconto, o PDF
-- mostra apenas o valor total, sem bloco de oferta.
-- =============================================================

ALTER TABLE orcamento
    ADD COLUMN valor_sem_desconto NUMERIC(12, 2),
    ADD COLUMN nome_oferta        VARCHAR(60);

ALTER TABLE orcamento
    ADD CONSTRAINT ck_orcamento_valor_sem_desconto
        CHECK (valor_sem_desconto IS NULL OR valor_sem_desconto > valor_total);
