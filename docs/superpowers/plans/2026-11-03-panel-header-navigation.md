# Panel Header Navigation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Simplificar o header desktop do painel sem remover o acesso ao perfil ou às configurações.

**Architecture:** A lista central de navegação deixa de produzir os links redundantes. O `Header` reutiliza o `CogIcon` existente para expor configurações como ação utilitária ao lado da identidade do usuário. A navegação mobile permanece inalterada.

**Tech Stack:** React, TypeScript, React Router, Tailwind CSS, ESLint, Vite

**Spec:** `docs/superpowers/specs/2026-11-03-panel-header-navigation-design.md`

## Global Constraints

- Alterar apenas o comportamento desktop autenticado do header do painel.
- Preservar os links mobile de perfil e ajustes.
- Reutilizar o `CogIcon` existente, sem adicionar dependências.
- Manter nomes acessíveis nos controles que exibem somente ícones.

## Review Focus

- Usuário autenticado no painel continua acessando o perfil pelo avatar e nome.
- Configurações continuam acessíveis por teclado e leitor de tela.
- Usuário administrador mantém o link “Admin”.
- Navegação mobile conserva “Perfil”/“Admin” e “Ajustes”.
- Header público não sofre alterações.

---

### Task 1: Simplificar a navegação do header desktop

**Files:**
- Modify: `src/components/layout/panelNavigation.ts`
- Modify: `src/components/layout/Header.tsx`

**Interfaces:**
- Consumes: `CogIcon`, `profilePath`, `getPanelNavigationLinks()` e `getMobilePanelLinks()` existentes.
- Produces: navegação desktop sem os links textuais redundantes e botão de configurações acessível.

- [ ] **Step 1: Remover os links desktop “Meu perfil” e “Configurações”**

Edite somente `getPanelNavigationLinks()`; não altere `getMobilePanelLinks()`.

- [ ] **Step 2: Adicionar o atalho visual de configurações**

Importe `CogIcon` e insira um `Link` circular para `/painel/configuracoes` entre o link de perfil e o botão “Sair”, com `aria-label="Configurações"` e `title="Configurações"`.

- [ ] **Step 3: Validar análise estática e produção**

Run: `npm.cmd run lint`
Expected: exit code 0.

Run: `npm.cmd run build`
Expected: exit code 0 e geração do PWA.

- [ ] **Step 4: Revisar o diff e commitar**

Run: `git diff --check`
Expected: nenhuma inconsistência.

Commit: `refactor(header): simplificar navegacao do painel`

