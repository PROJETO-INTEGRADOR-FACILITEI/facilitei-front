# Production Release Hardening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the legal/password release with general support, auditable account suspension, and production-ready administrator configuration.

**Architecture:** Extend the existing support case workflow rather than introducing a separate moderation subsystem. Persist account state in `usuario`, enforce it in authentication/session restoration, surface it in the admin case contract, and keep deployment-specific administrator identities in environment variables.

**Tech Stack:** Java 21, Spring Boot 3, Spring Security sessions, JPA, Flyway/MySQL, React 19, TypeScript, Vitest, Docker Compose.

**Spec:** `docs/superpowers/specs/2026-11-01-production-release-hardening-design.md`

## Global Constraints

- Existing accounts migrate to `ACTIVE` without manual intervention.
- Suspension and reactivation require an administrator and an auditable written reason.
- Configured administrators cannot be suspended through support cases.
- No production email address, payment credential, or CNPJ is committed.
- Both repositories must pass their complete test/build suites after merge into `main`.

## Review Focus

- Suspended users with a pre-existing session must lose authenticated access.
- A support decision must not suspend the acting or another configured administrator.
- General support must not require a related service or reported user.
- Closing a case and suspending its reported account must preserve the written conclusion in history.
- Missing `APP_ADMIN_EMAILS` must leave admin access disabled without breaking ordinary login.

---

### Task 1: Persist and enforce account suspension

**Files:**
- Create: API Flyway migration and account-status enum.
- Modify: API `Usuario`, authentication service, session filter, repositories.
- Test: API authentication and session-filter tests.

**Interfaces:**
- Produces: durable `AccountStatus` and immediate session rejection for suspended users.

- [ ] Write failing tests for login, restored sessions, and existing sessions of suspended accounts.
- [ ] Run focused tests and confirm suspension behavior is missing.
- [ ] Add the migration, entity fields, and authentication/session enforcement.
- [ ] Run focused tests and the complete API suite.
- [ ] Commit the task.

### Task 2: Apply suspension decisions from support cases

**Files:**
- Modify: API support DTOs, service, event enum, and tests.
- Modify: front API types and admin case page.
- Test: API support service tests and front support decision helpers/components.

**Interfaces:**
- Consumes: `AccountStatus` from Task 1.
- Produces: suspend/reactivate actions and suspension state in case details.

- [ ] Write failing service tests for suspension, reactivation, missing reason, self-targeting, and configured-admin protection.
- [ ] Run tests and confirm the actions do not exist.
- [ ] Implement the API contract and audited state changes.
- [ ] Add the admin controls and typed response fields in the front end.
- [ ] Run focused and complete suites.
- [ ] Commit API and front changes separately.

### Task 3: Add first-class general support

**Files:**
- Modify: API support type/service/tests.
- Modify: front support labels, creation modal, center defaults, admin filters, and tests.

**Interfaces:**
- Produces: `SUPORTE` cases with no mandatory service or reported user.

- [ ] Write failing API and front tests for the new type/default behavior.
- [ ] Run tests and confirm `SUPORTE` is absent.
- [ ] Implement labels, payload rules, history/notification copy, and filters.
- [ ] Run focused and complete suites.
- [ ] Commit API and front changes separately.

### Task 4: Harden deployment configuration and documentation

**Files:**
- Modify: API `.env.example`, Docker Compose, Render/Railway documentation, and README.
- Modify: local legal-test Compose without committing a production operator address.

**Interfaces:**
- Produces: documented `APP_ADMIN_EMAILS` setup for deployment operators.

- [ ] Add configuration assertions where applicable and update templates/docs.
- [ ] Validate rendered Compose configuration with an empty and populated admin list.
- [ ] Commit repository-owned configuration/docs.

### Task 5: Verify, merge, and publish

**Files:** No product files expected.

**Interfaces:**
- Consumes: all earlier tasks.
- Produces: verified `main` branches on both remotes.

- [ ] Run API full tests/package, front full tests/lint/PWA build, and Docker smoke tests.
- [ ] Review both complete branch diffs for security and migration risk.
- [ ] Merge each feature branch into local `main` without rewriting history.
- [ ] Re-run full suites on merged `main`.
- [ ] Push both `main` branches and verify remote heads.

