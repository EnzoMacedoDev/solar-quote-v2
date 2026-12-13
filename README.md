# SolarQuote · GDS Solar

Sistema interno de gestão de orçamentos de energia solar.

| Parte    | Tecnologia                                         | Pasta       |
|----------|----------------------------------------------------|-------------|
| Frontend | React 19, Vite, Tailwind CSS 4, Axios, Lucide      | `frontend/` |
| Backend  | Java 25, Spring Boot 4.1, Spring Data JPA, Flyway  | `backend/`  |
| Banco    | PostgreSQL                                         | —           |

## Pré-requisitos

- JDK 25
- Node.js 20.19+ ou 22.12+ (`node -v` para conferir)
- PostgreSQL instalado e rodando

## 1. Criar o banco local (uma vez só)

1. Abra o pgAdmin, conecte como `postgres` e abra o **Query Tool**.
2. Abra o arquivo `docs/criar-banco-local.sql`, troque `TROQUE_ESTA_SENHA` por uma senha sua e execute.

As tabelas **não** são criadas à mão: o Flyway cria tudo quando o backend sobe.

## 2. Rodar o backend

1. Copie `backend/.env.example` para `backend/.env` e preencha `DB_PASSWORD` com a senha do passo anterior.
2. No IntelliJ: **File → Open** → selecione a pasta `backend` → abra como projeto Maven.
3. Confira em **File → Project Structure → SDK** se o JDK 25 está selecionado.
4. Rode a classe `SolarQuoteApplication`.
5. Acesse <http://localhost:8080/api/health>. O esperado:

```json
{ "api": "ONLINE", "banco": "CONECTADO", "versaoBanco": "...", "verificadoEm": "..." }
```

Pelo terminal (sem IntelliJ): `cd backend` e `./mvnw spring-boot:run` (Windows: `mvnw.cmd spring-boot:run`).

## 3. Rodar o frontend

```bash
cd frontend
npm install
npm run dev
```

Acesse <http://localhost:5173>. No canto superior direito deve aparecer "Sistema online".

Em desenvolvimento existe a página **Componentes** (menu lateral), um guia visual de todos os componentes. Ela não aparece na versão de produção.

Em desenvolvimento o Vite repassa as chamadas `/api` para `localhost:8080`, então não é preciso configurar nada no `frontend/.env`.

## Problemas comuns

| Mensagem | Causa provável |
|---|---|
| `password authentication failed for user "solarquote"` | Senha do `backend/.env` diferente da usada no script SQL |
| `Connection to localhost:5432 refused` | O serviço do PostgreSQL não está rodando |
| `Could not resolve placeholder 'DB_URL'` | O arquivo `backend/.env` não existe ou está em outra pasta |
| `Port 8080 was already in use` | Outro programa usa a porta. Feche-o ou defina `PORT=8081` no `.env` |
| Tela mostra "API" em vermelho | Backend parado ou rodando em outra porta |

## Variáveis de ambiente

**backend/.env**

| Variável | Obrigatória | Exemplo |
|---|---|---|
| `DB_URL` | sim | `jdbc:postgresql://localhost:5432/solarquote` |
| `DB_USERNAME` | sim | `solarquote` |
| `DB_PASSWORD` | sim | — |
| `CORS_ALLOWED_ORIGINS` | não | `http://localhost:5173` |
| `PORT` | não | `8080` |

**frontend/.env** (opcional)

| Variável | Uso |
|---|---|
| `VITE_API_URL` | Endereço da API em produção. Vazio em desenvolvimento. |
| `VITE_BACKEND_URL` | Para onde o Vite repassa `/api` em desenvolvimento |

## Estrutura

```
backend/src/main/java/br/com/gdssolar/solarquote/
  config/       CORS e demais configurações
  controller/   endpoints REST
  service/      regras de negócio
  dto/          objetos de entrada e saída da API
  exception/    exceções e tratamento global de erros
backend/src/main/resources/db/migration/   migrations do Flyway (V1__..., V2__...)

frontend/src/
  components/ui/       componentes reutilizáveis (Button, Input, Modal, Table...)
  components/layout/   Sidebar, Header, indicador de conexão
  layouts/             estrutura das telas (sidebar + header + conteúdo)
  pages/               uma pasta por tela
  routes/              rotas e itens do menu
  services/            chamadas à API (Axios)
  hooks/               lógica reutilizável (useToast, useApiStatus)
  context/             estado global (notificações)
  utils/               formatadores, arredondamento, status dos orçamentos
```
