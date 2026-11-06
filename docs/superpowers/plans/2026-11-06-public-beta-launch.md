# Public Beta Launch Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publicar o Facilitei hoje com banco operacional zerado, uso profissional gratuito, comunicação coerente e uma rota de recuperação validada antes do reset.

**Architecture:** A cobrança continuará no código, mas ficará desligada pela configuração já respeitada pelo backend. O frontend tratará `cobrancaHabilitada=false` como beta gratuito e enviará novos profissionais ao painel. O banco será limpo por uma operação única no Railway depois de um backup restaurável, sem migração destrutiva no repositório.

**Tech Stack:** React 19, TypeScript, Vitest, Spring Boot, MySQL 8, Railway, Mercado Pago preservado e desabilitado.

**Spec:** `docs/superpowers/specs/2026-11-06-public-beta-launch-design.md`

## Global Constraints

- Nenhuma cobrança ou checkout pode ficar disponível durante o beta gratuito.
- O reset remove todos os dados operacionais, inclusive usuários e administradores, mas preserva schema e `flyway_schema_history`.
- Um backup restaurável precisa existir antes da primeira instrução destrutiva.
- Objetos S3 não serão apagados neste lançamento.
- A integração do Mercado Pago continuará no código para reativação futura.
- Nenhum push, deploy ou reset ocorre antes de testes e revisão da branch.

## Review Focus

- `cobrancaHabilitada=false` não pode mostrar checkout, preço ou aviso de ambiente de teste — coberto na Task 1.
- O cadastro profissional não pode terminar na tela de assinatura — coberto na Task 2.
- A Home não pode prometer ou sugerir mensalidade durante o beta gratuito — coberto na Task 2.
- O reset não pode truncar `flyway_schema_history` nem tabelas de outro banco — verificado por comando com `table_schema = DATABASE()` e pós-condições na Task 4.
- Falha ou ausência de backup precisa interromper o reset — gate operacional obrigatório na Task 4.

---

### Task 1: Apresentação do beta gratuito

**Files:**
- Modify: `src/lib/assinatura.ts`
- Create: `src/lib/assinatura.test.ts`
- Modify: `src/pages/AssinaturaPrestadorPage.tsx`

**Interfaces:**
- Consumes: `AssinaturaPrestador.cobrancaHabilitada`.
- Produces: `getSubscriptionPresentation(assinatura)` com textos e flags para a tela de plano.

- [ ] **Step 1: Write the failing tests**

Adicionar testes que exijam, quando a cobrança está desligada: título `Beta gratuito`, descrição de acesso liberado, `showCheckout=false` e `showTestEnvironment=false`; quando ligada, preservar a comunicação e o checkout atuais.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/lib/assinatura.test.ts`
Expected: FAIL porque `getSubscriptionPresentation` ainda não existe.

- [ ] **Step 3: Implement and consume `getSubscriptionPresentation`**

Usar a apresentação na página, esconder o aviso de teste sem cobrança, manter o botão de retorno ao painel e não renderizar preço, aceite ou checkout no beta gratuito.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/lib/assinatura.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

Run: `git add src/lib/assinatura.ts src/lib/assinatura.test.ts src/pages/AssinaturaPrestadorPage.tsx && git commit -m "feat(beta): apresentar acesso profissional gratuito"`

### Task 2: Entrada direta no produto e comunicação pública

**Files:**
- Modify: `src/lib/professionalNavigation.ts`
- Modify: `src/lib/professionalNavigation.test.ts`
- Modify: `src/components/register/RegisterTrabalhador.tsx`
- Modify: `src/pages/HomePage.tsx`
- Modify: `src/pages/HomePage.test.tsx`

**Interfaces:**
- Consumes: conclusão bem-sucedida do cadastro profissional.
- Produces: `professionalPostRegistrationPath` com valor `/painel` e comunicação pública de beta gratuito.

- [ ] **Step 1: Write failing navigation and copy tests**

Exigir que o destino pós-cadastro seja `/painel` e que a Home contenha `Durante o beta, profissionais usam o Facilitei sem mensalidade.`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/lib/professionalNavigation.test.ts src/pages/HomePage.test.tsx`
Expected: FAIL no novo destino/copy.

- [ ] **Step 3: Implement the navigation and copy**

Exportar a rota em `professionalNavigation.ts`, usá-la no cadastro e substituir a frase de assinatura na Home pelo texto aprovado de beta gratuito.

- [ ] **Step 4: Run focused and full verification**

Run: `npx vitest run src/lib/professionalNavigation.test.ts src/pages/HomePage.test.tsx`
Expected: PASS.

Run: `npm test && npm run lint && npm run build`
Expected: todos concluídos sem erro.

- [ ] **Step 5: Commit**

Run: `git add src/lib/professionalNavigation.ts src/lib/professionalNavigation.test.ts src/components/register/RegisterTrabalhador.tsx src/pages/HomePage.tsx src/pages/HomePage.test.tsx docs/superpowers/specs/2026-11-06-public-beta-launch-design.md docs/superpowers/plans/2026-11-06-public-beta-launch.md && git commit -m "feat(beta): liberar entrada sem assinatura"`

### Task 3: Revisão, integração e publicação do código

**Files:**
- Review: diff de `main` até a branch de lançamento.

**Interfaces:**
- Consumes: Tasks 1 e 2 verificadas.
- Produces: `main` do frontend testada e publicada no GitHub/Railway.

- [ ] **Step 1: Request independent code review**

Revisar fluxo gratuito, ausência de checkout, redirecionamento, responsividade e regressões.

- [ ] **Step 2: Fix Critical/Important findings with RED→GREEN tests**

Expected: nenhuma pendência Critical/Important antes da integração.

- [ ] **Step 3: Merge locally and run verification on `main`**

Run: `npm test && npm run lint && npm run build`
Expected: todos concluídos sem erro.

- [ ] **Step 4: Push `main` and wait for Railway**

Expected: deployment do frontend com status `SUCCESS` e `www.facilitei.online` respondendo 200.

### Task 4: Backup, configuração gratuita e reset único

**Files:**
- No repository changes.

**Interfaces:**
- Consumes: MySQL do ambiente production, variáveis do serviço da API e serviço temporário `prelaunch-reset-temp`.
- Produces: backup restaurável, banco sem dados operacionais e cobrança desabilitada.

- [ ] **Step 1: Create and verify an on-demand Railway MySQL backup**

Expected: backup com timestamp de hoje visível como concluído/restaurável. Se não houver backup, STOP sem executar reset.

- [ ] **Step 2: Set safe production variables**

Definir no serviço da API `MERCADOPAGO_MONTHLY_AMOUNT_CENTS=0`, `MAIL_FROM=contato@facilitei.online` e manter `LEGAL_PAYMENTS_MODE=TEST`.

Expected: deployment da API `SUCCESS`; `/api/legal/config` continua com `paymentsMode=TEST`.

- [ ] **Step 3: Create the one-shot reset service**

Usar `mysql:8`, referências privadas do serviço MySQL e comando que gera `TRUNCATE TABLE` somente para `table_schema = DATABASE()` e exclui `flyway_schema_history`. Executar `FOREIGN_KEY_CHECKS=0/1` na mesma sessão.

Expected: logs mostram contagem de usuários antes do reset e zero depois, sem imprimir PII ou credenciais.

- [ ] **Step 4: Verify reset postconditions**

Confirmar via consulta do serviço temporário: `usuario=0`, tabelas de negócio vazias e `flyway_schema_history>0`. Confirmar via API pública: `totalElements=0` em profissionais.

- [ ] **Step 5: Remove the old seed service**

Remover `seed-demo-temp` somente após as pós-condições e o backup estarem confirmados. Manter `prelaunch-reset-temp` parado até a limpeza das contas descartáveis do smoke test.

### Task 5: Smoke test final e entrega

**Files:**
- No repository changes.

**Interfaces:**
- Consumes: produção vazia, frontend/API publicados e cobrança desligada.
- Produces: evidência de que o lançamento aceita usuários reais.

- [ ] **Step 1: Verify public surfaces**

Confirmar HTTP 200, PWA, documentos legais, lista vazia de profissionais e ausência de erros CORS.

- [ ] **Step 2: Create disposable client and professional accounts**

Usar endereços explicitamente temporários, aceitar documentos legais e validar login, perfil e visibilidade do profissional sem assinatura.

- [ ] **Step 3: Exercise the service flow**

Validar solicitação, aceite e abertura do chat sem bloqueio de cobrança.

- [ ] **Step 4: Run the reset one final time**

Reexecutar `prelaunch-reset-temp`, remover as contas descartáveis e confirmar novamente `usuario=0` e lista pública vazia. Depois excluir o serviço temporário, deixando o produto pronto para os primeiros cadastros reais.

- [ ] **Step 5: Hand off first-admin action**

Informar o endereço configurado em `APP_ADMIN_EMAILS` sem expor segredos e orientar o proprietário a criar a primeira conta administrativa.
