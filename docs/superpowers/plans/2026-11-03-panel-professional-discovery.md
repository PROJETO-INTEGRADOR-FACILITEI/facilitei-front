# Panel Professional Discovery Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Manter busca e perfil de profissionais dentro do painel do cliente sem remover as rotas públicas existentes.

**Architecture:** As páginas atuais serão registradas também como rotas filhas protegidas de `/painel`. Um helper puro decidirá se um card abre o perfil público ou o perfil interno com base no pathname atual, permitindo testes sem acoplar a regra ao React Router.

**Tech Stack:** React, TypeScript, React Router, Vitest, Tailwind CSS, Vite PWA

**Spec:** `docs/superpowers/specs/2026-11-03-panel-professional-discovery-design.md`

## Global Constraints

- Reutilizar as páginas existentes, sem duplicar busca ou perfil.
- Preservar `/profissionais` e `/trabalhador/:id` como rotas públicas.
- Não alterar contratos da API.
- Não adicionar dependências.
- Manter os destinos internos restritos pelo `ProtectedRoute` existente.

## Review Focus

- Os três menus do painel do cliente apontam para `/painel/profissionais`.
- Cards na busca pública continuam abrindo `/trabalhador/:id`.
- Cards no dashboard e na busca interna abrem `/painel/profissionais/:id`.
- A rota interna de perfil recebe o mesmo parâmetro `id` esperado pela página atual.
- Trabalhadores e visitantes não sofrem alteração involuntária em seus fluxos públicos.

---

### Task 1: Integrar a jornada de profissionais ao painel

**Files:**
- Create: `src/lib/professionalNavigation.ts`
- Create: `src/lib/professionalNavigation.test.ts`
- Modify: `src/components/layout/panelNavigation.ts`
- Modify: `src/components/layout/panelNavigation.test.ts`
- Modify: `src/components/ui/TrabalhadorCard.tsx`
- Modify: `src/pages/DashboardClientePage.tsx`
- Modify: `src/routes/index.tsx`

**Interfaces:**
- Produces: `panelProfessionalsPath` e `getProfessionalProfilePath(workerId: string, pathname: string): string`.
- Consumes: `SolicitarServicoPage`, `TrabalhadorProfilePage`, `useLocation()` e a navegação existente do painel.

- [ ] **Step 1: Escrever testes falhando para os destinos internos**

Em `panelNavigation.test.ts`, esperar `/painel/profissionais` nos links desktop, menu hambúrguer e barra inferior de clientes. Em `professionalNavigation.test.ts`, esperar perfil interno para path iniciado por `/painel` e perfil público para `/profissionais`.

- [ ] **Step 2: Executar os testes e confirmar RED**

Run: `npx.cmd vitest run src/components/layout/panelNavigation.test.ts src/lib/professionalNavigation.test.ts`
Expected: FAIL porque os destinos internos e o helper ainda não existem.

- [ ] **Step 3: Implementar os destinos e as rotas protegidas**

Criar o helper puro, atualizar os três links do painel, usar o helper em `TrabalhadorCard`, alterar “Novo pedido” e registrar `profissionais` e `profissionais/:id` sob `/painel`.

- [ ] **Step 4: Executar testes, lint e build**

Run: `npm.cmd test`
Expected: todos os testes passam.

Run: `npm.cmd run lint`
Expected: exit code 0.

Run: `npm.cmd run build`
Expected: exit code 0 e PWA gerado.

- [ ] **Step 5: Revisar e commitar**

Run: `git diff --check`
Expected: nenhuma inconsistência nos arquivos de produto e teste.

Commit: `feat(panel): manter descoberta de profissionais no painel`

