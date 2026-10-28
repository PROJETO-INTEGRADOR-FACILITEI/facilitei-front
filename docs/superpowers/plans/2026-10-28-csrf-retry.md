# CSRF Retry Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fazer a primeira solicitação funcionar mesmo quando o token CSRF do navegador estiver desatualizado.

**Architecture:** O Spring Security devolverá um código próprio para falhas CSRF. Um interceptor Axios reconhecerá somente esse código, renovará o token e repetirá a requisição uma vez.

**Tech Stack:** Spring Boot, Spring Security, MockMvc, React, TypeScript, Axios e Vitest.

**Spec:** `docs/superpowers/specs/2026-10-28-csrf-retry-design.md`

## Global Constraints

- Não alterar Railway, deploy ou configuração de produção.
- Não repetir respostas `403` que não tenham o código `CSRF_INVALID`.
- Limitar cada requisição a no máximo um retry de CSRF.

## Review Focus

- CSRF ausente deve ter código identificável.
- Autorização negada deve continuar sem código de CSRF.
- A segunda falha CSRF deve ser devolvida sem novo retry.
- A requisição repetida deve usar o token renovado.
- Requisições concorrentes não devem disparar renovações desnecessárias.

---

### Task 1: Identificar falha CSRF no backend

**Files:**
- Modify: `../facilitei-api/src/main/java/psg/facilitei/Security/SecurityConfig.java`
- Test: `../facilitei-api/src/test/java/psg/facilitei/Integration/SecurityIntegrationTest.java`

**Interfaces:**
- Produces: resposta JSON `{"code":"CSRF_INVALID","message":"Token de segurança inválido ou expirado."}` para `MissingCsrfTokenException` e `InvalidCsrfTokenException`.

- [ ] Escrever testes de integração para diferenciar CSRF de autorização.
- [ ] Executar os testes e confirmar a falha esperada.
- [ ] Implementar o tratamento específico no `AccessDeniedHandler`.
- [ ] Executar os testes e confirmar sucesso.

### Task 2: Renovar e repetir uma vez no frontend

**Files:**
- Modify: `src/lib/api.ts`
- Modify: `package.json`
- Modify: `package-lock.json`
- Test: `src/lib/api.test.ts`

**Interfaces:**
- Consumes: resposta `403` com `data.code === "CSRF_INVALID"`.
- Produces: retry único da configuração Axios original após `refreshCsrfToken()`.

- [ ] Adicionar Vitest e escrever testes para retry, ausência de retry em autorização e limite de uma tentativa.
- [ ] Executar o teste e confirmar a falha esperada.
- [ ] Implementar o interceptor e atualizar o cabeçalho com o novo token.
- [ ] Executar os testes do frontend e confirmar sucesso.
- [ ] Executar build, lint e suíte do backend.
