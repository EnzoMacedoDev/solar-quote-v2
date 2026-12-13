-- Modelos de painéis solares usados na calculadora e nos orçamentos.
-- Painéis não são apagados quando saem de linha: são desativados (ativo = false).

CREATE TABLE painel_solar (
    id            BIGSERIAL      PRIMARY KEY,
    nome          VARCHAR(120)   NOT NULL,
    fabricante    VARCHAR(80)    NOT NULL,
    potencia_wp   INTEGER        NOT NULL,
    preco         NUMERIC(12, 2) NOT NULL,
    ativo         BOOLEAN        NOT NULL DEFAULT TRUE,
    criado_em     TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ    NOT NULL DEFAULT NOW(),

    CONSTRAINT ck_painel_potencia_positiva CHECK (potencia_wp > 0),
    CONSTRAINT ck_painel_preco_nao_negativo CHECK (preco >= 0)
);

-- dois painéis não podem ter o mesmo nome (sem diferenciar maiúsculas)
CREATE UNIQUE INDEX uk_painel_solar_nome ON painel_solar (LOWER(nome));
