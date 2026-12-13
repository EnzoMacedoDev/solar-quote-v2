-- =============================================================
-- SolarQuote - criação do banco de dados LOCAL (desenvolvimento)
-- Execute UMA vez conectado como o usuário "postgres"
-- (pelo pgAdmin -> Query Tool, ou pelo terminal com psql).
--
-- Troque TROQUE_ESTA_SENHA por uma senha sua e use a MESMA
-- senha no arquivo backend/.env (DB_PASSWORD).
-- As tabelas NÃO são criadas aqui: quem cria é o Flyway,
-- automaticamente, quando o backend sobe.
-- =============================================================

CREATE USER solarquote WITH PASSWORD 'TROQUE_ESTA_SENHA';

CREATE DATABASE solarquote
    OWNER solarquote
    ENCODING 'UTF8'
    TEMPLATE template0;
