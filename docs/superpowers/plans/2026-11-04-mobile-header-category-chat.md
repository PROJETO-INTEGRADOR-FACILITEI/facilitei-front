# Mobile Header, Category Scroll and Chat Contrast Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Centralizar o header mobile, tornar a rolagem das categorias evidente e garantir contraste consistente nos balões enviados dos dois chats.

**Architecture:** O header usará uma variável CSS de espaçamento aplicada igualmente acima e abaixo, somando a safe area apenas ao topo. Um componente isolado observará as métricas do contêiner horizontal e renderizará a barra somente quando houver overflow. Os dois chats compartilharão a mesma paleta explícita para mensagens enviadas, independente do tema.

**Tech Stack:** React 19, TypeScript, Tailwind CSS, Vitest, Testing Library.

**Spec:** `docs/superpowers/specs/2026-11-04-mobile-header-category-scroll-chat-contrast-design.md`

## Global Constraints

- Manter alvos de toque de pelo menos 44 px no header.
- Manter a lista de categorias horizontal no mobile e em grade no desktop.
- Ocultar a barra de progresso quando não houver overflow horizontal.
- Usar verde-escuro e texto claro nos balões enviados em ambos os temas.
- Não alterar dados ou fluxo de cadastro dos profissionais.

## Review Focus

- Safe area igual a zero deve preservar espaçamento superior e inferior equilibrado no header — coberto na Task 1.
- Safe area maior que zero deve ser somada ao espaçamento, não substituí-lo — coberto na Task 1.
- Lista sem overflow não deve exibir indicador inútil — coberto na Task 2.
- Redimensionamento e rolagem devem atualizar tamanho e posição do indicador — coberto na Task 2.
- Paleta dos balões enviados deve manter contraste WCAG AA em qualquer tema — coberto na Task 3.

---

### Task 1: Espaçamento seguro e centralizado do header

**Files:**
- Modify: `src/components/layout/Header.tsx`
- Test: `src/components/layout/Header.mobile.test.tsx`

**Interfaces:**
- Consumes: safe area CSS fornecida pelo navegador.
- Produces: variável `--header-block-padding` e estilos de padding simétricos no elemento `header`.

- [ ] **Step 1: Write the failing test**

Adicionar teste `soma a safe area ao espaçamento vertical sem colar as ações no topo`, verificando no `header` que `paddingTop` usa `calc(env(safe-area-inset-top) + var(--header-block-padding))`, que `paddingBottom` usa a mesma variável e que o valor mobile é `0.625rem`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/components/layout/Header.mobile.test.tsx`
Expected: FAIL porque o header atual usa `safe-top` e `py-2.5`, sem estilos simétricos combinados.

- [ ] **Step 3: Implement the minimal header spacing**

Em `Header.tsx`, tipar o estilo CSS customizado, remover o conflito entre `safe-top` e `py-*`, aplicar a variável mobile de `0.625rem`, `0.75rem` em `sm` e preservar o espaçamento desktop de cada estado.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/components/layout/Header.mobile.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

Run: `git add src/components/layout/Header.tsx src/components/layout/Header.mobile.test.tsx && git commit -m "fix(header): centralizar acoes no mobile"`

### Task 2: Indicador de rolagem das categorias

**Files:**
- Create: `src/components/ui/HorizontalScrollProgress.tsx`
- Create: `src/components/ui/HorizontalScrollProgress.test.tsx`
- Modify: `src/pages/SolicitarServicoPage.tsx`

**Interfaces:**
- Consumes: `scrollLeft`, `scrollWidth` e `clientWidth` do contêiner horizontal.
- Produces: `HorizontalScrollProgress({ targetRef, className? })`, com trilho oculto sem overflow e indicador proporcional/sincronizado quando houver overflow.

- [ ] **Step 1: Write failing component tests**

Adicionar testes que configurem métricas reais no elemento alvo e verifiquem: ausência do indicador com `scrollWidth <= clientWidth`; largura de 40% e deslocamento de 33,33% com `clientWidth=200`, `scrollWidth=500`, `scrollLeft=100`; atualização após evento `scroll` e `resize`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/components/ui/HorizontalScrollProgress.test.tsx`
Expected: FAIL porque o componente ainda não existe.

- [ ] **Step 3: Implement `HorizontalScrollProgress`**

Usar estado derivado das métricas, listener passivo de `scroll`, `ResizeObserver` quando disponível e `resize` da janela como fallback. Renderizar trilho visual `aria-hidden="true"` somente quando `scrollWidth > clientWidth`.

- [ ] **Step 4: Integrate it into the category list**

Em `SolicitarServicoPage.tsx`, adicionar `categoryScrollRef`, associá-la ao contêiner existente e renderizar a barra logo abaixo, escondida em `lg`.

- [ ] **Step 5: Run tests to verify they pass**

Run: `npx vitest run src/components/ui/HorizontalScrollProgress.test.tsx`
Expected: PASS.

- [ ] **Step 6: Commit**

Run: `git add src/components/ui/HorizontalScrollProgress.tsx src/components/ui/HorizontalScrollProgress.test.tsx src/pages/SolicitarServicoPage.tsx && git commit -m "feat(categorias): indicar rolagem horizontal"`

### Task 3: Contraste compartilhado nos chats

**Files:**
- Create: `src/lib/chatPresentation.ts`
- Create: `src/lib/chatPresentation.test.ts`
- Modify: `src/pages/SupportCasePage.tsx`
- Modify: `src/pages/ChatPage.tsx`

**Interfaces:**
- Consumes: nenhum estado de tema.
- Produces: `OUTGOING_MESSAGE_STYLE` com fundo `#173D36` e texto `#F5F1E8`, usado pelos dois chats.

- [ ] **Step 1: Write the failing contrast test**

Adicionar teste que calcule luminância e contraste independentemente do código de produção, exija razão mínima `4.5` para as cores exportadas e confirme que o estilo não usa variáveis dependentes do tema.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/lib/chatPresentation.test.ts`
Expected: FAIL porque a paleta compartilhada ainda não existe.

- [ ] **Step 3: Implement and consume the shared palette**

Criar `chatPresentation.ts`, aplicar `OUTGOING_MESSAGE_STYLE` ao balão do usuário em `SupportCasePage.tsx` e ao balão próprio em `ChatPage.tsx`, mantendo metadados em branco com opacidade suficiente.

- [ ] **Step 4: Run focused and full verification**

Run: `npx vitest run src/lib/chatPresentation.test.ts src/components/layout/Header.mobile.test.tsx src/components/ui/HorizontalScrollProgress.test.tsx`
Expected: PASS.

Run: `npm test`
Expected: PASS de toda a suíte.

Run: `npm run build`
Expected: build concluído sem erros TypeScript/Vite.

- [ ] **Step 5: Commit**

Run: `git add src/lib/chatPresentation.ts src/lib/chatPresentation.test.ts src/pages/SupportCasePage.tsx src/pages/ChatPage.tsx docs/superpowers/specs/2026-11-04-mobile-header-category-scroll-chat-contrast-design.md docs/superpowers/plans/2026-11-04-mobile-header-category-chat.md && git commit -m "fix(chat): garantir contraste das mensagens enviadas"`
