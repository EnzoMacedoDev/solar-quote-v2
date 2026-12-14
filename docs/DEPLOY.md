# Publicar o SolarQuote (Render + Neon)

| Parte | Onde | Plano |
|---|---|---|
| Banco de dados (PostgreSQL) | **Neon** | Grátis, sem prazo de expiração (1 GB) |
| API (Spring Boot) | **Render** — Web Service (Docker) | Grátis (dorme após 15 min sem uso) |
| Site (React) | **Render** — Static Site | Grátis |

O arquivo `render.yaml` (na raiz do projeto) descreve os dois serviços do Render.
Depois de publicado, **cada `git push` na branch `main` atualiza o sistema sozinho**.

---

## 1. Banco de dados no Neon

1. Crie uma conta em <https://neon.com> (pode entrar com o GitHub).
2. **Create project**:
   - Project name: `solarquote`
   - Region: **AWS US East 1 (N. Virginia)** — perto do servidor do Render
   - Postgres version: a mais recente oferecida
3. No painel do projeto, clique em **Connect**.
   - **Desligue "Connection pooling"** (o Flyway precisa de conexão direta).
   - Você verá algo como:
     `postgresql://neondb_owner:SENHA@ep-xxxx-yyyy.us-east-1.aws.neon.tech/neondb?sslmode=require`
4. Separe as três informações (vamos usar no passo 3):

| Variável | Valor (a partir do exemplo acima) |
|---|---|
| `DB_URL` | `jdbc:postgresql://ep-xxxx-yyyy.us-east-1.aws.neon.tech/neondb?sslmode=require` |
| `DB_USERNAME` | `neondb_owner` |
| `DB_PASSWORD` | `SENHA` |

> Repare: `DB_URL` começa com `jdbc:postgresql://` e **não** leva usuário e senha.

As tabelas não precisam ser criadas: o backend cria tudo (Flyway) na primeira vez que sobe.

## 2. Enviar o projeto para o GitHub

```bash
git add .
git commit -m "Configuração de publicação no Render"
git push
```

## 3. Criar os serviços no Render

1. Entre em <https://render.com> com a conta do GitHub.
2. **New → Blueprint** → escolha o repositório do SolarQuote → branch `main`.
3. O Render lê o `render.yaml` e mostra os dois serviços: `solarquote-api` e `solarquote`.
4. Preencha as variáveis que ele pedir:

| Variável | Valor |
|---|---|
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | do passo 1 |
| `ADMIN_NOME` | seu nome |
| `ADMIN_EMAIL` | seu e-mail de acesso (será o administrador) |
| `ADMIN_SENHA` | uma senha forte (mínimo 8 caracteres) |
| `CORS_ALLOWED_ORIGINS` | `https://solarquote.onrender.com` |
| `VITE_API_URL` | `https://solarquote-api.onrender.com/api` |

   O `JWT_SECRET` é gerado sozinho pelo Render.

5. Clique em **Apply**. O primeiro deploy da API leva alguns minutos (ela compila o Java).

### Se os endereços forem diferentes

Se os nomes `solarquote` / `solarquote-api` já estiverem em uso, o Render cria endereços
com um sufixo (ex.: `solarquote-api-ab12.onrender.com`). Confira os endereços reais no painel e:

- no serviço **solarquote-api** → *Environment*: ajuste `CORS_ALLOWED_ORIGINS` para o endereço do site;
- no serviço **solarquote** → *Environment*: ajuste `VITE_API_URL` para o endereço da API + `/api`,
  e depois **Manual Deploy → Clear build cache & deploy** (o site só lê essa variável no build).

## 4. Conferir

1. Em **solarquote-api → Logs**, procure:
   - `Successfully applied 6 migrations` (ou as migrations V1 a V6)
   - `Primeiro usuário (administrador) criado: seu@email`
   - `Started SolarQuoteApplication`
2. Abra `https://solarquote-api.onrender.com/api/health` → deve mostrar `"banco":"CONECTADO"`.
3. Abra o site `https://solarquote.onrender.com` e entre com o `ADMIN_EMAIL` e `ADMIN_SENHA`.

## 5. Depois do primeiro acesso

- Em **Administração → Usuários**, cadastre as outras pessoas (ex.: Darlana).
- Apague a variável `ADMIN_SENHA` do serviço `solarquote-api` (ela só é usada quando o banco
  está vazio; não precisa ficar guardada).

## Como funciona no dia a dia

- **Primeiro acesso após 15 min sem uso:** a API "acorda" em cerca de 1 minuto. A tela de login
  avisa quando isso acontece. Para eliminar a espera, mude o serviço `solarquote-api` para o
  plano **Starter** (pago) no Render.
- **Atualizações:** `git push` na `main` → o Render publica a API e o site sozinho.
- **Variáveis de ambiente** ficam só no painel do Render, nunca no código.

## Backup do banco

No painel do Neon, o projeto guarda um histórico curto para restauração. Para ter uma cópia
própria, rode de vez em quando (precisa do PostgreSQL instalado no computador):

```bash
pg_dump "postgresql://neondb_owner:SENHA@HOST/neondb?sslmode=require" -Fc -f solarquote-backup.dump
```

## Sistema antigo

O sistema antigo continua no Render. No plano grátis, os serviços da mesma conta dividem
750 horas/mês; quando o novo estiver em uso, suspenda ou exclua o serviço antigo.
