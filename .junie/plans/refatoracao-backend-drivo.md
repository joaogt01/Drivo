---
sessionId: session-261116-093725-1n5h
---

# Requirements

## Visão Geral

Refatoração completa do backend NestJS do Drivo para arquitetura em camadas (Clean Architecture/Hexagonal) com foco em segurança, testabilidade e separação de responsabilidades, sem mudanças de comportamento para o frontend Next.js.

## Objetivos

- Separar claramente as camadas: domain, application, infrastructure, presentation
- Eliminar dependências de framework (NestJS, Prisma, bcrypt, JWT, Gemini) do domínio
- Garantir que toda regra de negócio vive no domínio com invariantes validadas
- Corrigir vulnerabilidades de segurança P0 antes de produção
- Manter contrato HTTP estável com o frontend durante a transição

## Escopo

**Incluído:**
- Backend NestJS (backend/src)
- Módulos: auth, vehicle, crlv, shared
- Configuração de testes (Jest)
- Ferramental de lint e build
- Segurança P0 e P1

**Excluído:**
- Mudanças de comportamento no frontend (exceto ajuste do campo error se decidido)
- Infraestrutura de deploy (Docker, CI/CD) - apenas documentação
- Novas funcionalidades de negócio

# Technical Design

## Implementação Atual

### Módulos identificados

**vehicle** (`backend/src/modules/vehicle/`): Já separado em domain/application/infrastructure/presentation. Entidade Vehicle é interface sem invariantes. Repository pattern implementado via VehicleRepository (porta) e PrismaVehicleRepository (adapter). Erros de domínio existem (VehicleNotFoundError, VehicleConflictError). Testing com InMemoryVehicleRepository.

**auth** (`backend/src/auth/`): Serviço monolítico (AuthService) que injeta PrismaService e JwtService diretamente. Lança exceções HTTP (ConflictException, UnauthorizedException). Sem separação de camadas. DTOs existem com validação.

**crlv** (`backend/src/crlv/`): Serviço monolítico (CrlvService) que mistura validação de arquivo, chamada ao Gemini e normalização. Injeta ConfigService e GoogleGenAI diretamente. Usa Express.Multer.File. Lança exceções HTTP.

**shared** (`backend/src/shared/`): DomainError com code obrigatório, DomainExceptionFilter, http-status.map.ts (apenas vehicle mapeado), env.validation.ts (valida DATABASE_URL, JWT_SECRET, GEMINI_API_KEY).

### Problemas identificados

- Vehicle é interface sem invariantes (placa, RENAVAM, chassi, ano não validados no domínio)
- Auth e CRLV sem separação de camadas
- Exceções HTTP lançadas em domain/application
- Unicidade global de placa, RENAVAM e chassi (vazamento entre usuários)
- Login revela se e-mail existe por tempo de resposta
- JWT sem algoritmo fixo, sem versão de senha, e-mail no payload
- Sem rate limiting
- Configuração do Jest com ESM mas suíte não validada
- 8 avisos de lint em create-vehicle.dto.spec.ts
- Dependências não usadas (passport-local)

### Padrões já estabelecidos

- DomainError como base de erros de domínio
- Filtro de exceções com mapeamento para HTTP
- Repository pattern (porta abstrata + adapter Prisma)
- DTOs com class-validator e whitelist
- ValidationPipe global com forbidNonWhitelisted
- Estrutura de pastas por camada no módulo vehicle

## Decisões Técnicas

1. **Uma porta por dependência externa**: Nunca injetar PrismaService, JwtService, GoogleGenAI ou bcrypt em application ou presentation
2. **Erros de domínio com code estável**: Nenhum erro de domínio conhece status HTTP. Mapeamento para HTTP em um único lugar
3. **Validação dupla**: DTO valida formato HTTP; value object valida regra de negócio no domínio
4. **Mapper explícito**: Nenhuma entidade serializada diretamente. Campos internos nunca saem
5. **ownerId explícito**: Casos de uso recebem ownerId; consulta filtra por dono no where
6. **Zero dependência de framework no domain**: Domain não importa @nestjs/*, @prisma/client, express, bcrypt, @google/genai, @nestjs/jwt

## Decisões Pendentes

1. **Unicidade**: ✓ Decidido — **por usuário**. Nova migration com índices compostos (userId + plate), (userId + renavam), (userId + chassis).
2. **Campo error**: ✓ Decidido — **usar código do domínio** (EMAIL_ALREADY_REGISTERED). Já implementado no DomainExceptionFilter.
3. **Validação RENAVAM/chassi**: Só formato por agora (11 dígitos / 17 chars VIN sem I, O, Q).
4. **Sessão**: ✓ Decidido — **refresh token em cookie HttpOnly** com access token de curta duração.
5. **CRLV e LGPD**: Pendente — confirmar base legal e contrato com provedor de IA antes de liberar em produção.

## Mudanças por Fase

### Fase 0: Baseline e ferramental
- Configuração real do Jest com ESM
- postinstall para prisma generate
- .env.example com documentação
- Correção de 8 avisos de lint
- Remoção de dependências não usadas
- Validação: npm test, npm run lint, npm run build

### Fase 1: Núcleo compartilhado
- DomainError com code obrigatório (já existe)
- Filtro de exceções padronizado
- Mapa de status centralizado com teste de cobertura
- Validação de ambiente reforçada (JWT_SECRET ≥32 chars, rejeição de placeholders em produção)
- P0: itens 5, 6

### Fase 2: Auth
- Estrutura domain/application/infrastructure/presentation
- Entidade User, value object Email
- Casos de uso: Register, Login, ChangePassword
- Portas: UserRepository, PasswordHasher, TokenIssuer
- Adapters: Prisma, bcrypt, JWT
- Login com tempo constante (hash fictício para usuário inexistente)
- JwtStrategy verifica existência do usuário
- Algoritmo JWT fixo
- Versão de senha no token
- Rate limiting em endpoints de auth
- Limite de senha em bytes UTF-8 (72)
- P0: itens 1-4; P1: itens 12-13

### Fase 3: Veículos
- Entidade Vehicle com construção validada
- Value objects: Plate, Renavam, Chassis
- Ano validado no domínio com data injetada
- userId no where de update/delete
- Decisão sobre unicidade
- Contrato HTTP mantido

### Fase 4: CRLV
- Porta CrlvExtractor na application (sem Express.Multer.File)
- Política de arquivo como regra de domínio (magic bytes)
- Adapter GeminiCrlvExtractor com timeout
- Use case ExtractCrlvData
- Erros de domínio no lugar de exceções HTTP
- Saída do modelo tratada como não confiável
- Nenhum dado pessoal persistido ou logado
- P1: itens 10-11, 14

### Fase 5: Presentation e contrato HTTP
- Controllers finos em todos os módulos
- Mappers explícitos de resposta
- Testes de ausência de campos sensíveis
- ParseUUIDPipe em todos os parâmetros de UUID
- Decisão sobre campo error

### Fase 6: Testes
- Unitários: domain e application com fakes
- Integração: repositórios Prisma com Postgres
- Contrato: snapshots de resposta
- E2E: fluxo completo
- Verificação de dependências entre camadas no CI

### Fase 7: Frontend
- Validação contra backend refatorado
- Ajuste do campo error se necessário

## Critérios de Qualidade (Definição de Pronto)

1. npm run lint com 0 erros e 0 avisos
2. npm run build sem erros de TypeScript
3. Suíte de testes unitários passando
4. Cobertura >90% de linhas em domain e application
5. Teste de contrato: snapshots comparados antes/depois
6. Verificação de dependências entre camadas no CI
7. Nenhum segredo ou placeholder em código
8. Frontend funcionando contra backend refatorado

## Riscos e Mitigações

| Risco | Mitigação |
|-------|----------|
| Quebra de contrato com frontend | Teste de contrato e homologação |
| Migration falhar com dados duplicados | Consulta de duplicidade antes e plano de correção |
| Invalidação de tokens ao mudar segredo | Comunicar usuários e planejar janela de deploy |
| Custo do Gemini em abuso | Rate limiting e limite diário por usuário |
| Regressão em lógica de domínio | Testes unitários do domínio antes de mexer na persistência |

# Delivery Steps

### ✓ Step 1: Fase 0: Baseline e ferramental
Configurar ferramental básico para validação do projeto antes de qualquer refatoração.

- Adicionar configuração real do Jest com suporte a ESM (@nestjs/common v12 é ESM)
- Adicionar script postinstall para `prisma generate` no package.json
- Criar `.env.example` na raiz e em backend/ documentando cada variável
- Confirmar que `.env` está no `.gitignore` (raiz e backend)
- Criar diretório `test/` ou remover scripts que apontam para ela (test:e2e)
- Corrigir os 8 avisos do lint em `create-vehicle.dto.spec.ts`
- Remover dependências não usadas: passport-local e @types/passport-local
- Confirmar finalidade de @nestjs/mau e rodar npm audit
- Confirmar nome do modelo padrão do Gemini (gemini-3.8-flash) contra documentação

### ✓ Step 2: Fase 1: Núcleo compartilhado
Consolidar núcleo compartilhado (shared/) com padrões transversais.

- Manter DomainError como base com code obrigatório (já existe)
- Filtro de exceções: resposta padronizada { statusCode, error: <code>, message } para erros de domínio; erros não mapeados viram 500 genérico sem detalhes internos
- Mapa de status centralizado (http-status.map.ts) com fallback explícito e teste que falha se um código de domínio não estiver mapeado
- Validação de ambiente: exigir DATABASE_URL, JWT_SECRET (mínimo 32 caracteres), GEMINI_API_KEY, CORS_ORIGIN, JWT_EXPIRES_IN
- Em produção, rejeitar placeholders (YOUR_APP_KEY, YOUR_APP_SECRET) e exigir OBSERVE_APP_KEY e OBSERVE_APP_SECRET reais
- Aplicar P0 de configuração: itens 5 (JWT_SECRET tamanho mínimo) e 6 (placeholders)

### ✓ Step 3: Fase 2: Auth com segurança P0
Refatorar módulo auth para arquitetura em camadas com correções de segurança P0.

- Criar estrutura domain/application/infrastructure/presentation em backend/src/modules/auth/
- Domain: entidade User, value object Email, erros de domínio (UserNotFoundError, EmailAlreadyRegisteredError, etc.)
- Application: casos de uso RegisterUseCase, LoginUseCase, ChangePasswordUseCase; portas UserRepository, PasswordHasher, TokenIssuer
- Infrastructure: adapters PrismaUserRepository, BcryptPasswordHasher, JwtTokenIssuer
- Presentation: AuthController fino, DTOs com class-validator, mappers de resposta
- Login com usuário inexistente executa verificação de senha contra hash fictício (tempo constante)
- JwtStrategy verifica se o usuário ainda existe antes de aceitar o token
- Limite de tamanho de senha em bytes UTF-8 (máximo 72 para bcrypt)
- Fixar algoritmo JWT explicitamente na assinatura e verificação
- Incluir versão/data de troca de senha no token JWT
- Adicionar rate limiting em /auth/login, /auth/register, /auth/change-password
- Testes: unitários do domain, casos de uso com fakes, contrato do controller

### ✓ Step 4: Fase 3: Veículos com domínio validado
Refinar módulo vehicle com entidade validada e value objects.

- Transformar Vehicle de interface em entidade com construção validada
- Value object Plate: aceita formato Mercosul (LLLNLNN) e antigo (LLLNNNN), normalizado em maiúsculas
- Value object Renavam: 11 dígitos numéricos; validar dígito verificador conforme regra oficial
- Value object Chassis: 17 caracteres; confirmar regra VIN (exclui I, O, Q)
- Ano: inteiro entre 1900 e ano atual + 2 (modelo), regra no domínio com data injetada
- Normalização (trim, caixa alta) permanece no domínio, não no DTO
- Adicionar userId ao where de update e delete (defesa em profundidade)
- Decisão sobre unicidade: global (como hoje) ou por usuário (nova migration com índices compostos)
- Manter contrato HTTP: rotas, status e formato de resposta inalterados
- Testes: value objects, entidade, casos de uso com InMemoryVehicleRepository

### ✓ Step 5: Fase 4: CRLV refatorado
Refatorar módulo CRLV para arquitetura em camadas com segurança.

- Porta CrlvExtractor na application, recebendo DocumentInput (buffer, tipo, tamanho), sem Express.Multer.File
- Política de arquivo como regra de domínio: tamanho máximo, tipos permitidos, validação de magic bytes
- Adapter GeminiCrlvExtractor na infrastructure: prompt, schema de resposta, chamada, timeout, tratamento de erro
- Use case ExtractCrlvData: valida documento, chama porta, valida e normaliza saída, devolve tipo de resultado
- Erros de domínio no lugar de BadRequestException e ServiceUnavailableException
- Tratar saída do modelo como dado não confiável: nenhum campo sem validação
- Nenhum dado pessoal do CRLV persistido nem registrado em log
- Validar magic bytes do arquivo (P1 item 10)
- Definir timeout na chamada ao Gemini (P1 item 11)
- Confirmar base legal LGPD e contrato com provedor de IA (decisão 5)
- Testes: domínio, casos de uso com fakes, adapter com mock do Gemini

### ✓ Step 6: Fase 5: Presentation e contrato HTTP
Garantir contrato HTTP consistente e controllers finos em todos os módulos.

- Controllers finos: recebem DTO, chamam caso de uso, aplicam mapper de saída
- Mapper explícito para cada resposta pública (VehicleMapper, UserMapper, etc.)
- Teste que garante que passwordHash e campos internos nunca aparecem nas respostas
- Manter DTOs com whitelist e forbidNonWhitelisted (já configurado no main.ts)
- Confirmar que todos os parâmetros de rota de UUID usam ParseUUIDPipe
- Decisão sobre campo error das respostas: manter formato antigo ('Conflict') ou usar código do domínio (EMAIL_ALREADY_REGISTERED)
- Se campo error mudar, ajustar apenas os pontos do frontend que o leem (lib/api.ts)
- Teste de contrato: snapshot de status e formato de resposta (sucesso e erro) para cada endpoint

### ✓ Step 7: Fase 6-7: Testes e homologação
Completar suíte de testes e validação final com frontend.

- Domínio: testes unitários dos value objects e entidades, incluindo casos inválidos e limites
- Application: testes dos casos de uso com fakes em memória, cobrindo sucesso, conflito, não encontrado, dono diferente, falha de porta externa
- Infrastructure: testes de integração dos repositórios Prisma com Postgres real (container de teste), incluindo tradução de violação de unicidade
- Presentation: testes de controller com contexto Nest, verificando status, corpo e ausência de campos sensíveis
- Contrato: suíte que compara respostas antes e depois da refatoração
- E2E: fluxo registro → login → criar veículo → listar → atualizar → excluir, com banco de teste
- Validar frontend (lib/api.ts e telas) contra backend refatorado em ambiente de homologação
- Verificação automática de dependências entre camadas no CI (domain/application não importam framework)
- Checklist final: npm run lint (0 erros, 0 avisos), npm run build, npm test, cobertura >90% domain/application

### ✓ Step 8: Decisões pendentes — unicidade por usuário, código de domínio no error, refresh token
Implementar as 4 decisões pendentes solicitadas pelo usuário.

- **Unicidade por usuário**: Remover `@unique` global de plate, renavam, chassis no schema Prisma. Adicionar índices compostos únicos `(userId, plate)`, `(userId, renavam)`, `(userId, chassis)`. Criar migration.
- **Código de domínio no campo error**: Já implementado no DomainExceptionFilter. Confirmar que o frontend lê o campo `error` como código de domínio.
- **Frontend ajuste do campo error**: Atualizar `lib/api.ts` para extrair o código de domínio do campo `error` da resposta e propagar para as telas.
- **Refresh token em cookie HttpOnly**: Adicionar porta `RefreshTokenRepository` na application. Criar adapter com Prisma (tabela `RefreshToken` no schema). Modificar `TokenIssuer` para emitir par access + refresh token. Configurar cookies HttpOnly, Secure, SameSite no AuthController. Adicionar endpoint `/auth/refresh` para rotacionar tokens. Invalidar refresh tokens na troca de senha. Atualizar frontend para não armazenar access token no localStorage, usando apenas o cookie do refresh token.
- Testes: verificar unicidade por usuário, refresh token rotation, invalidação na troca de senha.