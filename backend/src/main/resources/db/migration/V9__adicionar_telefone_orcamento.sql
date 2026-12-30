-- =============================================================
-- Telefone do cliente em cada orçamento (opcional), para enviar pelo WhatsApp.
-- Fica no orçamento e não no cliente porque clientes são reaproveitados
-- pelo nome: duas pessoas com o mesmo nome não podem dividir o número.
-- Guardado só com DDD + número, sem símbolos (ex.: 62999998888).
-- =============================================================

ALTER TABLE orcamento
    ADD COLUMN telefone          VARCHAR(11),
    ADD COLUMN telefone_whatsapp BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE orcamento
    ADD CONSTRAINT ck_orcamento_telefone
        CHECK (telefone IS NULL OR telefone ~ '^[0-9]{10,11}$'),
    ADD CONSTRAINT ck_orcamento_whatsapp_com_telefone
        CHECK (telefone IS NOT NULL OR NOT telefone_whatsapp);
