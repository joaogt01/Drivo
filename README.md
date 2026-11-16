# Drivo — Gestão de Veículos

Aplicação web full-stack para gerenciamento de veículos, desenvolvida com Next.js e NestJS. O projeto utiliza autenticação JWT com refresh tokens, extração inteligente de dados CRLV via Google Gemini AI, persistência relacional com PostgreSQL e Docker Compose para simplificar a configuração e a execução do ambiente.

## 1. Tecnologias utilizadas

| Camada | Tecnologia | Finalidade |
|---|---|---|
| Frontend | Next.js 16, React 19, TypeScript e Tailwind CSS 4 | Interface, navegação e estilização |
| Backend | NestJS 12 e TypeScript | API REST e regras de negócio |
| ORM | Prisma 6 | Acesso ao banco e versionamento do schema |
| Banco de dados | PostgreSQL 17 | Persistência dos dados |
| Autenticação | JWT com refresh tokens (cookie HttpOnly) | Autenticação e proteção de rotas |
| IA | Google Gemini AI | Extração de dados de documentos CRLV |
| Rate Limiting | @nestjs/throttler | Proteção contra abuso de endpoints |
| Observabilidade | Observe | Métricas e logs em produção |
| Infraestrutura | Docker e Docker Compose (Node 22 Alpine) | Containerização e execução integrada |
| Linter | oxlint | Análise estática de código |
| Testes | Jest | Testes unitários e E2E |

## 2. Funcionalidades

### Autenticação e segurança

- Cadastro de usuários com validação de dados.
- Login com emissão de access token JWT.
- Refresh tokens armazenados em cookies HttpOnly com rotação automática.
- Logout com limpeza do cookie de refresh token.
- Consulta dos dados do usuário autenticado (`/auth/me`).
- Alteração de senha com validação da senha atual.
- Rate limiting nos endpoints sensíveis (login, registro, mudança de senha).

### Veículos

- Cadastro de veículos com campos como marca, modelo, ano, placa, RENAVAM, chassi, cor, combustível, tipo e apelido.
- Listagem de todos os veículos do usuário autenticado.
- Consulta detalhada de um veículo específico.
- Edição de dados do veículo.
- Exclusão de veículo.
- Isolamento de dados: cada usuário só acessa seus próprios veículos.

### Extração de dados CRLV

- Upload de imagem ou PDF do CRLV (até 10 MB).
- Extração automática dos dados do veículo usando Google Gemini AI.
- Validação de tipo e tamanho do arquivo enviado.

## 3. Arquitetura e organização

O projeto está organizado em dois componentes principais: frontend e backend, executados junto ao banco de dados por meio do Docker Compose.

### Frontend

Desenvolvido com Next.js 16, React 19, TypeScript e Tailwind CSS 4, é responsável pela interface, navegação entre páginas e interação com a API.

O frontend utiliza a App Router do Next.js com as seguintes páginas:

- **`/login`** — autenticação do usuário.
- **`/cadastro`** — registro de nova conta.
- **`/veiculos`** — listagem dos veículos do usuário.
- **`/veiculos/novo`** — cadastro de novo veículo (com suporte a extração via CRLV).
- **`/veiculos/[id]`** — visualização e edição de um veículo.
- **`/perfil`** — gerenciamento do perfil do usuário.

A comunicação com a API é feita através de um cliente centralizado (`lib/api.ts`) que gerencia tokens de acesso, refresh automático de sessão e tratamento de erros. O Tailwind CSS 4 com Turbopack fornece estilização utilitária e rápida.

### Backend — Clean Architecture

Construído com NestJS 12, o backend segue os princípios de Clean Architecture, organizando cada módulo em camadas distintas:

- **Domain:** entidades, value objects, regras de negócio e erros de domínio.
- **Application:** use cases e ports (interfaces) que orquestram os fluxos da aplicação.
- **Infrastructure:** implementações concretas dos ports (repositórios Prisma, hasher bcrypt, emissor de tokens JWT, extrator Gemini AI).
- **Presentation:** controllers, DTOs com validação (class-validator) e guards de autenticação.

Os módulos implementados são:

- **Auth:** registro, login, refresh de tokens, logout, consulta de perfil e alteração de senha.
- **Vehicle:** CRUD completo de veículos com isolamento por usuário.
- **CRLV:** upload e extração de dados do CRLV usando Google Gemini AI.
- **Prisma:** serviço e módulo de conexão com o banco de dados.
- **Shared:** utilitários como filtros de exceção de domínio e mapeamento de status HTTP.

O backend também inclui:

- **Rate limiting** via `@nestjs/throttler` nos endpoints sensíveis.
- **Validação de dados** com `class-validator` e `ValidationPipe`.
- **Refresh tokens** armazenados em cookies HttpOnly com rotação automática.
- **Observabilidade** com Observe para métricas e logs em produção.

### Banco de dados

O PostgreSQL 17 armazena os dados persistentes da aplicação, enquanto o Prisma 6 fornece uma camada tipada de acesso ao banco e gerencia as migrations.

O schema contém três modelos:

- **User:** identificação, nome, email, hash de senha e versão de senha.
- **RefreshToken:** hash do token de refresh vinculado ao usuário com data de expiração.
- **Vehicle:** dados do veículo (marca, modelo, ano, placa, RENAVAM, chassi, cor, combustível, tipo, apelido) vinculado ao proprietário.

Constraints de unicidade garantem que um usuário não cadastre dois veículos com a mesma placa, RENAVAM ou chassi.

## 4. Decisões técnicas

### Separação entre frontend e backend

A aplicação utiliza duas camadas independentes, se comunicando por meio de uma API REST. Essa abordagem permite evoluir a interface e as regras de negócio separadamente, além de facilitar a substituição ou expansão de clientes no futuro.

### Clean Architecture no backend

O backend adota Clean Architecture com separação em camadas (Domain, Application, Infrastructure, Presentation). Essa organização isola as regras de negócio das detalhes de implementação, facilitando testes unitários com repositórios in-memory e permitindo trocar tecnologias de infraestrutura sem afetar a lógica central.

### TypeScript em toda a stack

O TypeScript é utilizado no frontend e no backend para adicionar tipagem estática, melhorar a legibilidade e detectar erros durante o desenvolvimento. No backend, value objects e domain errors reforçam a integridade dos dados.

### Prisma e PostgreSQL

A combinação oferece persistência relacional, consultas tipadas e migrations versionadas. O PostgreSQL é adequado para representar as relações entre usuários e veículos, enquanto o Prisma simplifica o acesso aos dados. Constraints de unicidade no banco garantem a integridade dos dados (placa, RENAVAM e chassi únicos por usuário).

### Autenticação com JWT e refresh tokens

A autenticação utiliza dois tokens: um access token JWT de curta duração (enviado no header Authorization) e um refresh token de longa duração (armazenado em cookie HttpOnly). Essa estratégia reduz o risco de roubo de sessão, pois o refresh token não é acessível via JavaScript. O logout limpa o cookie do servidor.

### Rate limiting

Os endpoints sensíveis (login, registro, mudança de senha) possuem rate limiting configurado via `@nestjs/throttler` para proteger contra tentativas de brute force e abuso da API.

### Extração de dados CRLV com Gemini AI

O módulo CRLV utiliza a API do Google Gemini para extrair automaticamente os dados do veículo a partir de uma imagem ou PDF do documento. Isso simplifica o cadastro, pois o usuário pode enviar o CRLV e os campos são preenchidos automaticamente.

### Tailwind CSS no frontend

O frontend utiliza Tailwind CSS 4 com Turbopack para estilização utilitária, permitindo desenvolvimento rápido de interfaces responsivas sem a necessidade de arquivos CSS separados.

### Docker Compose com multi-stage builds

A containerização padroniza a execução dos serviços e reduz diferenças entre ambientes. Os Dockerfiles usam multi-stage builds com Node 22 Alpine para imagens otimizadas. O backend executa as migrations do Prisma automaticamente ao iniciar o container.

## 5. Pré-requisitos

- Git.
- Docker Desktop no Windows ou Docker Engine e Docker Compose no Linux.
- Chave de API do Google Gemini (obter em [aistudio.google.com/apikey](https://aistudio.google.com/apikey)).
- Arquivo `.env` configurado conforme o `backend/.env.example`.

## 6. Instalação e execução

Clone o repositório:

```bash
git clone https://github.com/joaogt01/Drivo.git
cd Drivo
```

Crie o arquivo de ambiente a partir do exemplo.

**Windows — PowerShell:**

```powershell
Copy-Item backend/.env.example backend/.env
```

**Linux — Bash:**

```bash
cp backend/.env.example backend/.env
```

Edite `backend/.env` e preencha as variáveis obrigatórias:

| Variável | Descrição |
|---|---|
| `DATABASE_URL` | URL de conexão com o PostgreSQL (configurada automaticamente pelo Docker Compose) |
| `JWT_SECRET` | Segredo para assinatura dos tokens JWT (mínimo 32 caracteres) |
| `GEMINI_API_KEY` | Chave de API do Google Gemini para extração de CRLV |

As demais variáveis possuem valores padrão e podem ser ajustadas conforme necessário. Não utilize credenciais reais em arquivos versionados.

Inicie a aplicação na raiz do projeto:

```bash
docker compose up -d --build
```

O comando constrói as imagens necessárias e inicia os serviços definidos na configuração do Compose.

### Endereços

| Serviço | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend | http://localhost:3001 |

### Comandos úteis

Visualizar o estado dos serviços:

```bash
docker compose ps
```

Acompanhar os logs:

```bash
docker compose logs -f
```

Encerrar os serviços:

```bash
docker compose down
```

O comando `docker compose down` não remove os volumes nomeados por padrão. Para remover também os dados persistidos, seria necessário utilizar `docker compose down -v`; essa operação é destrutiva.

## 7. Testes

Os testes ajudam a validar o comportamento do backend e a compilação do frontend.

### Backend

No diretório `backend`, instale as dependências:

```bash
npm ci
```

Execute os testes unitários:

```bash
npm test -- --runInBand
```

Execute os testes E2E:

```bash
npm run test:e2e -- --runInBand
```

Os testes E2E podem depender de variáveis de ambiente e serviços configurados. Consulte a configuração de testes do projeto antes de executá-los.

### Frontend

No diretório `frontend`, instale as dependências e valide a compilação de produção:

```bash
npm ci
npm run build
```

## 8. Limitações e melhorias futuras

### Limitações

Devido ao tempo disponível para o desenvolvimento, algumas funcionalidades complementares e melhorias de acabamento não foram concluídas.

- **Documentação da API:** a documentação interativa com OpenAPI/Swagger não foi implementada. Sua adição facilitaria a consulta dos endpoints, parâmetros, DTOs, códigos de resposta e requisitos de autenticação.

- **Imagens personalizadas dos veículos:** a configuração e o gerenciamento de imagens personalizadas para cada veículo não foram implementados. A funcionalidade incluiria upload, pré-visualização, substituição e remoção de imagens, além de validação de formato e tamanho dos arquivos.

- **Cobertura de testes:** apesar da existência de testes unitários e E2E, ainda há espaço para ampliar os cenários de integração, especialmente nos fluxos completos de autenticação com refresh tokens e extração de CRLV.

### Melhorias planejadas

- **Implementar OpenAPI/Swagger:** disponibilizar documentação interativa da API, com descrição dos endpoints, exemplos de requisição e resposta, validações e autenticação JWT.

- **Adicionar imagens personalizadas:** permitir que cada veículo tenha uma imagem própria, com upload, visualização, substituição e exclusão, incluindo validação de arquivos e armazenamento apropriado.

- **Expandir os testes automatizados:** cobrir mais cenários de integração, autorização, validação de dados e falhas inesperadas.

- **Automatizar a qualidade do código:** configurar CI/CD para executar testes, validações e builds a cada alteração.

- **Fortalecer a operação em produção:** aprimorar logs estruturados, monitoramento, backups e configurações de segurança específicas para o ambiente de implantação.

## 9. Estrutura do repositório

```text
Drivo/
├── backend/
│   ├── src/
│   │   ├── modules/
│   │   │   ├── auth/          # Autenticação: login, register, refresh, logout, change password
│   │   │   ├── vehicle/       # CRUD de veículos com isolamento por usuário
│   │   │   └── crlv/          # Extração de dados CRLV via Gemini AI
│   │   ├── prisma/            # Serviço e módulo do Prisma
│   │   ├── shared/            # Utilitários: filtros, mapeamento de status, validação
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── prisma/
│   │   └── schema.prisma      # Schema do banco: User, RefreshToken, Vehicle
│   ├── test/                  # Testes E2E
│   ├── Dockerfile
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── login/         # Página de login
│   │   │   ├── cadastro/      # Página de registro
│   │   │   ├── veiculos/      # Listagem, criação e edição de veículos
│   │   │   ├── perfil/        # Página de perfil
│   │   │   └── components/    # Componentes reutilizáveis
│   │   └── lib/
│   │       ├── api.ts         # Cliente API com gestão de tokens
│   │       └── vehicles.ts    # Utilitários de veículos
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml         # Serviços: PostgreSQL, backend, frontend
└── README.md
```

## Autor

**João Victor** — [GitHub](https://github.com/joaogt01)
