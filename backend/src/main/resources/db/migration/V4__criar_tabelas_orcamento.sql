-- =============================================================
-- Orçamentos: cliente, orçamento, sistema fotovoltaico, itens
-- e histórico de status.
-- =============================================================

-- Clientes são reaproveitados pelo nome (sem diferenciar maiúsculas).
CREATE TABLE cliente (
    id        BIGSERIAL    PRIMARY KEY,
    nome      VARCHAR(150) NOT NULL,
    criado_em TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX uk_cliente_nome ON cliente (LOWER(nome));

-- Numeração dos orçamentos por ano: ORC-2026-0001, ORC-2026-0002...
CREATE TABLE orcamento_sequencia (
    ano    INTEGER PRIMARY KEY,
    ultimo INTEGER NOT NULL
);

CREATE TABLE orcamento (
    id               BIGSERIAL      PRIMARY KEY,
    codigo           VARCHAR(20)    NOT NULL,
    cliente_id       BIGINT         NOT NULL REFERENCES cliente (id),
    local_instalacao VARCHAR(150)   NOT NULL,
    status           VARCHAR(30)    NOT NULL,
    valor_entrada    NUMERIC(12, 2),
    valor_instalacao NUMERIC(12, 2),
    valor_total      NUMERIC(12, 2) NOT NULL,
    criado_por       BIGINT         NOT NULL REFERENCES usuario (id),
    criado_em        TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    atualizado_em    TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    excluido_em      TIMESTAMPTZ,

    CONSTRAINT uk_orcamento_codigo UNIQUE (codigo),
    CONSTRAINT ck_orcamento_status CHECK (status IN
        ('EM_ELABORACAO', 'ENVIADO', 'AGUARDANDO_RETORNO', 'APROVADO', 'RECUSADO')),
    CONSTRAINT ck_orcamento_valores CHECK (
        (valor_entrada IS NULL OR valor_entrada >= 0)
        AND (valor_instalacao IS NULL OR valor_instalacao >= 0)
        AND valor_total >= 0)
);
CREATE INDEX ix_orcamento_ativos_criacao ON orcamento (criado_em DESC) WHERE excluido_em IS NULL;
CREATE INDEX ix_orcamento_cliente ON orcamento (cliente_id);

-- Dados do sistema no momento do orçamento. Os campos painel_* são uma
-- cópia do painel: alterar o cadastro do painel depois não muda o orçamento.
CREATE TABLE sistema_fotovoltaico (
    id                 BIGSERIAL      PRIMARY KEY,
    orcamento_id       BIGINT         NOT NULL REFERENCES orcamento (id) ON DELETE CASCADE,
    painel_id          BIGINT         NOT NULL REFERENCES painel_solar (id),
    painel_nome        VARCHAR(120)   NOT NULL,
    painel_fabricante  VARCHAR(80)    NOT NULL,
    painel_potencia_wp INTEGER        NOT NULL,
    painel_preco       NUMERIC(12, 2) NOT NULL,
    quantidade_paineis INTEGER        NOT NULL,
    potencia_total_wp  BIGINT         NOT NULL,
    potencia_kwp       NUMERIC(10, 3) NOT NULL,
    geracao_mensal_kwh NUMERIC(12, 3) NOT NULL,

    CONSTRAINT uk_sistema_orcamento UNIQUE (orcamento_id),
    CONSTRAINT ck_sistema_quantidade CHECK (quantidade_paineis > 0)
);
CREATE INDEX ix_sistema_painel ON sistema_fotovoltaico (painel_id);

CREATE TABLE item_orcamento (
    id           BIGSERIAL      PRIMARY KEY,
    orcamento_id BIGINT         NOT NULL REFERENCES orcamento (id) ON DELETE CASCADE,
    ordem        INTEGER        NOT NULL,
    descricao    VARCHAR(200)   NOT NULL,
    quantidade   NUMERIC(10, 2) NOT NULL,
    unidade      VARCHAR(20),

    CONSTRAINT ck_item_quantidade CHECK (quantidade > 0)
);
CREATE INDEX ix_item_orcamento ON item_orcamento (orcamento_id);

CREATE TABLE historico_status_orcamento (
    id              BIGSERIAL   PRIMARY KEY,
    orcamento_id    BIGINT      NOT NULL REFERENCES orcamento (id) ON DELETE CASCADE,
    status_anterior VARCHAR(30),
    status_novo     VARCHAR(30) NOT NULL,
    usuario_id      BIGINT      NOT NULL REFERENCES usuario (id),
    alterado_em     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX ix_historico_orcamento ON historico_status_orcamento (orcamento_id, alterado_em);
