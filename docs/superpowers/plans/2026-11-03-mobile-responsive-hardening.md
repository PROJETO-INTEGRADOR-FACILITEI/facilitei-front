# Mobile Responsive Hardening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Manter as ações do header sempre clicáveis no mobile, restaurar os atalhos administrativos e eliminar overflow horizontal na página “Como funciona”.

**Architecture:** A navegação continuará centralizada em `panelNavigation.ts`, com uma lista explícita para o contexto administrativo mobile. O header receberá contenção estrutural de viewport e alvos de toque consistentes, enquanto a decoração da página pública será isolada em uma camada que não participa da largura útil.

**Tech Stack:** React, TypeScript, React Router, Tailwind CSS, Vitest, Testing Library, Vite

**Spec:** `docs/superpowers/specs/2026-11-03-mobile-responsive-hardening-design.md`

## Global Constraints

- Preservar o visual e a navegação desktop.
- Não adicionar dependências.
- Suportar larguras de 320, 360, 375, 390 e 430 pixels.
- Manter alvos de toque principais com pelo menos 44 pixels.
- Escrever e executar o teste de regressão antes de cada alteração de produção.

## Review Focus

- Usuário administrador em `/admin` precisa alcançar perfil e configurações pelo menu hambúrguer.
- Usuário autenticado em rota pública precisa ver sino e menu dentro do viewport a 320 pixels.
- O badge de notificações não pode tornar o botão menor nem empurrar o header.
- A decoração de “Como funciona” não pode ampliar a largura rolável da página.
- O menu e o painel de notificações precisam continuar acessíveis por teclado e toque.

---

### Task 1: Navegação administrativa mobile

**Files:**
- Modify: `src/components/layout/panelNavigation.ts:43-60`
- Test: `src/components/layout/panelNavigation.test.ts`

**Interfaces:**
- Consumes: `getPanelNavigationLinks(user, isAdminArea)` e `PanelNavigationLink`.
- Produces: `getMobileMenuNavigationLinks(user, true)` com links de admin, painel, perfil e configurações.

- [ ] **Step 1: Escrever o teste que reproduz a perda de atalhos em `/admin`**

Adicionar um caso que chama `getMobileMenuNavigationLinks({ role: "cliente", admin: true }, true)` e espera `['/admin', '/painel', '/painel/perfil', '/painel/configuracoes']`.

- [ ] **Step 2: Executar o teste e confirmar a falha correta**

Run: `npm test -- src/components/layout/panelNavigation.test.ts`
Expected: FAIL porque o resultado atual contém somente `/admin` e `/painel`.

- [ ] **Step 3: Implementar a lista administrativa mobile mínima**

Alterar apenas o ramo `isAdminArea && user.admin` de `getMobileMenuNavigationLinks` para incluir os quatro destinos aprovados, sem alterar `getPanelNavigationLinks`.

- [ ] **Step 4: Executar o teste e confirmar que passa**

Run: `npm test -- src/components/layout/panelNavigation.test.ts`
Expected: PASS.

---

### Task 2: Header contido e ações tocáveis

**Files:**
- Modify: `src/components/layout/Header.tsx:77-190`
- Modify: `src/components/notifications/NotificationCenter.tsx:105-124`
- Create: `src/components/layout/Header.mobile.test.tsx`

**Interfaces:**
- Consumes: `Header`, `NotificationCenter` e o estado autenticado de `useAuthStore`.
- Produces: header limitado ao viewport e botões “Notificações”/“Abrir menu” com 44 pixels.

- [ ] **Step 1: Escrever testes de contrato responsivo**

Renderizar `Header` em `MemoryRouter` com o centro de notificações isolado e verificar que o header possui contenção de viewport, o container interno permite encolhimento e o grupo de ações não encolhe. Renderizar `NotificationCenter` com as consultas isoladas e verificar classe de 44 pixels no botão rotulado “Notificações”.

- [ ] **Step 2: Executar os testes e confirmar as falhas corretas**

Run: `npm test -- src/components/layout/Header.mobile.test.tsx`
Expected: FAIL nas asserções das classes ainda ausentes e no botão atual de 40 pixels.

- [ ] **Step 3: Implementar a contenção mínima**

Adicionar ao header largura máxima de viewport e clipping horizontal; ao container interno, `w-full min-w-0`; ao grupo esquerdo, encolhimento/overflow explícitos; manter o grupo direito com `shrink-0`. Alterar o sino para `h-11 w-11` sem modificar seu comportamento.

- [ ] **Step 4: Executar os testes e confirmar que passam**

Run: `npm test -- src/components/layout/Header.mobile.test.tsx`
Expected: PASS.

---

### Task 3: Decoração segura e pente-fino responsivo

**Files:**
- Modify: `src/pages/AboutPage.tsx:22-31`
- Create: `src/pages/AboutPage.mobile.test.tsx`

**Interfaces:**
- Consumes: estrutura visual atual de `AboutPage`.
- Produces: camada decorativa isolada, sem eventos de ponteiro e sem overflow horizontal.

- [ ] **Step 1: Escrever o teste da camada decorativa**

Renderizar `AboutPage`, localizar a camada `data-testid="about-decoration"` e verificar `absolute`, `inset-0`, `overflow-hidden` e `pointer-events-none`; verificar também que os blobs usam tamanhos menores no mobile e `sm:` para recuperar o tamanho desktop.

- [ ] **Step 2: Executar o teste e confirmar a falha correta**

Run: `npm test -- src/pages/AboutPage.mobile.test.tsx`
Expected: FAIL porque a camada isolada ainda não existe.

- [ ] **Step 3: Implementar a camada decorativa isolada**

Adicionar `isolate` ao container da página, envolver os blobs numa camada absoluta contida e usar `h-64 w-64 sm:h-96 sm:w-96`, preservando cores e blur atuais.

- [ ] **Step 4: Executar o teste e confirmar que passa**

Run: `npm test -- src/pages/AboutPage.mobile.test.tsx`
Expected: PASS.

- [ ] **Step 5: Executar verificação completa**

Run: `npm test -- --pool=threads`
Expected: todos os testes PASS.

Run: `npm run lint`
Expected: exit code 0.

Run: `npm run build`
Expected: exit code 0 e PWA gerado.

Run: `git diff --check`
Expected: nenhuma inconsistência nos arquivos de código e testes alterados.
