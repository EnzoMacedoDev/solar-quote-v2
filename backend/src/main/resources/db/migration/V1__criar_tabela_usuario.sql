-- Usuários que acessam o SolarQuote.
-- A senha nunca é guardada: só o hash BCrypt dela.

CREATE TABLE usuario (
    id            BIGSERIAL    PRIMARY KEY,
    nome          VARCHAR(120) NOT NULL,
    email         VARCHAR(160) NOT NULL,
    senha_hash    VARCHAR(100) NOT NULL,
    ativo         BOOLEAN      NOT NULL DEFAULT TRUE,
    criado_em     TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- e-mail único sem diferenciar maiúsculas de minúsculas
CREATE UNIQUE INDEX uk_usuario_email ON usuario (LOWER(email));
