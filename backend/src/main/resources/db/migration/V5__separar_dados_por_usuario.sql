-- =============================================================
-- Cada usuário passa a ver apenas os próprios orçamentos e clientes.
-- Orçamentos já têm o dono (criado_por). Aqui os clientes ganham
-- dono também: o mesmo nome pode existir uma vez para cada usuário.
-- =============================================================

ALTER TABLE cliente ADD COLUMN usuario_id BIGINT REFERENCES usuario (id);

-- 1. O dono do cliente é quem criou o primeiro orçamento dele.
UPDATE cliente c
SET usuario_id = (SELECT o.criado_por FROM orcamento o WHERE o.cliente_id = c.id ORDER BY o.id LIMIT 1);

-- Cliente sem orçamento (não deveria existir): fica com o primeiro usuário.
UPDATE cliente SET usuario_id = (SELECT MIN(id) FROM usuario) WHERE usuario_id IS NULL;

-- 2. Se outro usuário também tinha orçamento para esse cliente, ele ganha uma cópia própria do cliente.
DROP INDEX uk_cliente_nome;

INSERT INTO cliente (nome, criado_em, usuario_id)
SELECT DISTINCT c.nome, c.criado_em, o.criado_por
FROM orcamento o
JOIN cliente c ON c.id = o.cliente_id
WHERE o.criado_por <> c.usuario_id;

UPDATE orcamento o
SET cliente_id = copia.id
FROM cliente original, cliente copia
WHERE o.cliente_id = original.id
  AND o.criado_por <> original.usuario_id
  AND copia.usuario_id = o.criado_por
  AND LOWER(copia.nome) = LOWER(original.nome);

-- 3. Regras novas
ALTER TABLE cliente ALTER COLUMN usuario_id SET NOT NULL;
CREATE UNIQUE INDEX uk_cliente_usuario_nome ON cliente (usuario_id, LOWER(nome));
CREATE INDEX ix_orcamento_dono ON orcamento (criado_por) WHERE excluido_em IS NULL;
