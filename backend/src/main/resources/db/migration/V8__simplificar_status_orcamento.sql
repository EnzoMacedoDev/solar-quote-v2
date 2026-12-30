-- =============================================================
-- Status dos orçamentos passam de 5 para 4:
--   EM_ELABORACAO      -> NAO_ENVIADO (só mudou o nome)
--   AGUARDANDO_RETORNO -> ENVIADO     (enviado já significa aguardando retorno)
-- APROVADO e RECUSADO continuam iguais.
-- =============================================================

ALTER TABLE orcamento DROP CONSTRAINT ck_orcamento_status;

UPDATE orcamento SET status = 'NAO_ENVIADO' WHERE status = 'EM_ELABORACAO';
UPDATE orcamento SET status = 'ENVIADO'     WHERE status = 'AGUARDANDO_RETORNO';

ALTER TABLE orcamento ADD CONSTRAINT ck_orcamento_status CHECK (status IN
    ('NAO_ENVIADO', 'ENVIADO', 'APROVADO', 'RECUSADO'));

-- Histórico com os mesmos nomes novos.
UPDATE historico_status_orcamento SET status_anterior = 'NAO_ENVIADO' WHERE status_anterior = 'EM_ELABORACAO';
UPDATE historico_status_orcamento SET status_novo     = 'NAO_ENVIADO' WHERE status_novo     = 'EM_ELABORACAO';
UPDATE historico_status_orcamento SET status_anterior = 'ENVIADO'     WHERE status_anterior = 'AGUARDANDO_RETORNO';
UPDATE historico_status_orcamento SET status_novo     = 'ENVIADO'     WHERE status_novo     = 'AGUARDANDO_RETORNO';

-- "Enviado -> Aguardando retorno" virou "Enviado -> Enviado": não é mais uma mudança.
DELETE FROM historico_status_orcamento WHERE status_anterior = status_novo;
