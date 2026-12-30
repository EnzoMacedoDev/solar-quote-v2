# SolarQuote · GDS Solar

Sistema interno de gestão de orçamentos de energia solar.

| Parte    | Tecnologia                                         | Pasta       |
|----------|----------------------------------------------------|-------------|
| Frontend | React 19, Vite, Tailwind CSS 4, Axios, Lucide      | `frontend/` |
| Backend  | Java 25, Spring Boot 4.1, Spring Data JPA, Flyway  | `backend/`  |
| Banco    | PostgreSQL                                         | —           |

> **Publicação (Render + Neon):** veja [docs/DEPLOY.md](docs/DEPLOY.md).

## Pré-requisitos

- JDK 25
- Node.js 20.19+ ou 22.12+ (`node -v` para conferir)
- PostgreSQL instalado e rodando

## 1. Criar o banco local (uma vez só)

1. Abra o pgAdmin, conecte como `postgres` e abra o **Query Tool**.
2. Abra o arquivo `docs/criar-banco-local.sql`, troque `TROQUE_ESTA_SENHA` por uma senha sua e execute.

As tabelas **não** são criadas à mão: o Flyway cria tudo quando o backend sobe.

## 2. Rodar o backend

1. Copie `backend/.env.example` para `backend/.env` e preencha:
   - `DB_PASSWORD`: a senha do passo anterior
   - `JWT_SECRET`: uma chave aleatória. No Git Bash, gere com `openssl rand -base64 48` e cole o resultado
   - `ADMIN_NOME`, `ADMIN_EMAIL`, `ADMIN_SENHA`: o primeiro usuário do sistema (senha com 8+ caracteres). Ele é criado automaticamente na primeira vez que o backend sobe com o banco vazio.
2. No IntelliJ: **File → Open** → selecione a pasta `backend` → abra como projeto Maven.
3. Confira em **File → Project Structure → SDK** se o JDK 25 está selecionado.
4. Rode a classe `SolarQuoteApplication`.
5. Acesse <http://localhost:8080/api/health>. O esperado:

```json
{ "api": "ONLINE", "banco": "CONECTADO", "versaoBanco": "...", "verificadoEm": "..." }
```

No console deve aparecer `Primeiro usuário criado: seu@email` (só na primeira vez).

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

## Testes automáticos

A regra de cálculo (painéis × potência → kWp → kWh) existe no backend e no frontend.
Os dois lados são testados com os mesmos exemplos oficiais (ex.: 9 × 615 Wp = 5,535 kWp → 702,95 kWh).

```bash
cd backend && ./mvnw test     # Windows: mvnw.cmd test
cd frontend && npm test
```

O teste do PDF também gera arquivos de exemplo para conferir o visual:
`backend/target/orcamento-exemplo.pdf` (com oferta), `orcamento-sem-oferta.pdf` e `orcamento-muitos-itens.pdf`.

O PDF segue o modelo de 7 páginas da GDS Solar: capa, equipamentos e oferta, preço e proposta,
componentes do sistema, sobre nós, incluso na proposta e serviços/termos (validade de 07 dias).
O bloco "De R$ X / Por apenas R$ Y / Economize R$ Z" só aparece quando a opção
**Oferta especial** está marcada no orçamento (tipo Black Friday ou Promoção, mais o valor
sem desconto); sem ela, o PDF mostra "Investimento R$ total".

As imagens do PDF ficam em `backend/src/main/resources/pdf/` (`capa.jpg`, `cabecalho.jpg`,
`rodape.jpg`, fotos e ícones). Para trocar, basta substituir os arquivos mantendo os nomes.
Os textos fixos (Sobre nós, Incluso, Serviços, Termos) estão em `PdfOrcamentoService.java`.

## Problemas comuns

| Mensagem | Causa provável |
|---|---|
| `password authentication failed for user "solarquote"` | Senha do `backend/.env` diferente da usada no script SQL |
| `Connection to localhost:5432 refused` | O serviço do PostgreSQL não está rodando |
| `Could not resolve placeholder 'DB_URL'` | O arquivo `backend/.env` não existe ou está em outra pasta |
| `Port 8080 was already in use` | Outro programa usa a porta. Feche-o ou defina `PORT=8081` no `.env` |
| Indicador "Servidor offline" no topo | Backend parado ou rodando em outra porta |
| `JWT_SECRET não configurado ou com menos de 32 caracteres` | Falta a chave no `backend/.env` |
| `Could not resolve placeholder 'JWT_SECRET'` | Idem: a variável não existe no `.env` |
| `Nenhum usuário cadastrado. Defina ADMIN_EMAIL e ADMIN_SENHA` | Preencha as duas no `.env` e reinicie o backend |
| Login responde "E-mail ou senha inválidos" | Confira os dados; o usuário é criado só uma vez, mudar o `.env` depois não altera a senha |

## Variáveis de ambiente

**backend/.env**

| Variável | Obrigatória | Exemplo |
|---|---|---|
| `DB_URL` | sim | `jdbc:postgresql://localhost:5432/solarquote` |
| `DB_USERNAME` | sim | `solarquote` |
| `DB_PASSWORD` | sim | — |
| `JWT_SECRET` | sim | resultado de `openssl rand -base64 48` |
| `ADMIN_NOME` | primeira vez | `Enzo Macedo` |
| `ADMIN_EMAIL` | primeira vez | `enzo@gdssolar.com.br` |
| `ADMIN_SENHA` | primeira vez | mínimo 8 caracteres |
| `JWT_EXPIRACAO` | não | `8h` (duração da sessão) |
| `CORS_ALLOWED_ORIGINS` | não | `http://localhost:5173` |
| `DB_POOL_MAX` | não | `10` (máximo de conexões com o banco; `5` no Render) |
| `PORT` | não | `8080` |

**frontend/.env** (opcional)

| Variável | Uso |
|---|---|
| `VITE_API_URL` | Endereço da API em produção. Vazio em desenvolvimento. |
| `VITE_BACKEND_URL` | Para onde o Vite repassa `/api` em desenvolvimento |

## Estrutura

```
backend/src/main/java/br/com/gdssolar/solarquote/
  config/       CORS e criação do primeiro usuário
  controller/   endpoints REST
  service/      regras de negócio
  entity/       tabelas do banco (JPA)
  repository/   consultas ao banco
  security/     login, token JWT e regras de acesso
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
  context/             estado global (login e notificações)
  utils/               formatadores, arredondamento, status dos orçamentos
```

## Dados por usuário

- **Orçamentos e clientes são individuais:** cada usuário vê, edita, exclui e gera PDF apenas dos próprios.
  Acessar o orçamento de outro usuário responde 404 (não encontrado).
- **Painéis solares são um catálogo único** da empresa, compartilhado por todos.
- **A numeração dos orçamentos é única** da empresa (ORC-2026-0001, 0002...), por isso cada usuário vê números salteados.

## Usuários e administradores

- O primeiro usuário (criado pelo `.env`) é **administrador**.
- Administradores veem o menu **Administração → Usuários**: cadastrar, editar, desativar e redefinir senha.
  Administrador **não** vê orçamentos de outras pessoas.
- Todos podem trocar a própria senha pelo ícone de chave no rodapé do menu.
- Ao trocar ou redefinir uma senha, as sessões abertas com a senha antiga são encerradas.
- Proteções: ninguém desativa a si mesmo nem remove o próprio perfil de administrador,
  e o sistema sempre mantém pelo menos um administrador ativo.

## API

| Método | Endereço | Login? | Descrição |
|---|---|---|---|
| GET | `/api/health` | não | Situação da API e do banco |
| POST | `/api/auth/login` | não | Recebe `{ email, senha }`, devolve o token |
| GET | `/api/auth/me` | sim | Dados do usuário logado |
| PATCH | `/api/auth/senha` | sim | Troca a própria senha `{ senhaAtual, novaSenha }` e devolve um novo token |
| GET | `/api/usuarios` | admin | Lista usuários |
| POST | `/api/usuarios` | admin | Cadastra `{ nome, email, senha, administrador }` |
| PUT | `/api/usuarios/{id}` | admin | Edita `{ nome, email, administrador }` |
| PATCH | `/api/usuarios/{id}/situacao` | admin | Ativa/desativa `{ ativo }` |
| PATCH | `/api/usuarios/{id}/senha` | admin | Redefine a senha `{ novaSenha }` |
| GET | `/api/paineis?busca=&situacao=TODOS` | sim | Lista painéis (situacao: TODOS, ATIVOS, INATIVOS) |
| GET | `/api/paineis/ativos` | sim | Só os ativos (calculadora e orçamentos) |
| GET | `/api/paineis/{id}` | sim | Um painel |
| POST | `/api/paineis` | sim | Cadastra `{ nome, fabricante, potenciaWp, preco }` |
| PUT | `/api/paineis/{id}` | sim | Edita |
| PATCH | `/api/paineis/{id}/situacao` | sim | Ativa/desativa `{ ativo: true|false }` |
| DELETE | `/api/paineis/{id}` | sim | Exclui (bloqueado se o painel já foi usado em orçamento) |
| GET | `/api/clientes?busca=` | sim | Até 10 clientes para sugestão |
| GET | `/api/orcamentos?busca=&status=&pagina=0&tamanho=20` | sim | Lista paginada (mais recentes primeiro) |
| GET | `/api/orcamentos/contagem` | sim | Total e quantidade por status |
| GET | `/api/orcamentos/{id}` | sim | Orçamento completo |
| POST | `/api/orcamentos` | sim | Cria (status inicial: Não enviado). O `telefone` é opcional (DDD + número, só dígitos), com `telefoneWhatsapp` |
| PUT | `/api/orcamentos/{id}` | sim | Edita (mantém os dados do painel da época se o painel não mudar) |
| PATCH | `/api/orcamentos/{id}/status` | sim | Muda o status `{ status }` e registra no histórico |
| GET | `/api/orcamentos/{id}/historico` | sim | Histórico de status |
| DELETE | `/api/orcamentos/{id}` | sim | Exclusão lógica (some das listas, continua no banco) |
| GET | `/api/orcamentos/{id}/pdf?download=false` | sim | PDF do orçamento (modelo GDS Solar) |

Rotas com login exigem o cabeçalho `Authorization: Bearer {token}`.
