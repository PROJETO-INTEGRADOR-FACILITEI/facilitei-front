# Subscription Rights Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` (recommended) or `superpowers:executing-plans` to implement this plan after the legal foundation plan passes Gate A.

**Goal:** Make subscription cancellation preserve paid access and support an auditable, idempotent seven-day withdrawal refund when applicable.

**Architecture:** Persist every provider payment separately from the subscription. Cancellation stops future renewal but does not erase the paid entitlement. Withdrawal uses the persisted Mercado Pago payment id, cancels renewal, requests a full refund and records every transition for reconciliation.

**Tech Stack:** Spring Boot/JPA/Flyway, Mercado Pago REST API, React/TypeScript, Vitest.

**Spec:** `../specs/2026-10-29-conformidade-legal-design.md`

## Task 1: Persist subscription payment identity

**Files:**

- Create: `facilitei-api/src/main/resources/db/migration/V13__subscription_payments.sql`
- Create: `facilitei-api/src/main/java/psg/facilitei/Domain/AssinaturaPagamento.java`
- Create: `facilitei-api/src/main/java/psg/facilitei/Repository/AssinaturaPagamentoRepository.java`
- Modify: `facilitei-api/src/main/java/psg/facilitei/Domain/AssinaturaPrestador.java`
- Modify: `facilitei-api/src/main/java/psg/facilitei/Services/AssinaturaPrestadorService.java`
- Test: `facilitei-api/src/test/java/psg/facilitei/Services/AssinaturaPagamentoWebhookTest.java`

**Steps:**

- [ ] Write failing tests for approved payment persistence, duplicate webhook idempotency and out-of-order updates.
- [ ] Add payment rows with unique provider payment id, subscription id, amount, currency, paid time, status, refund status and timestamps.
- [ ] Add `cancelAtPeriodEnd` to the subscription without changing existing active entitlements.
- [ ] Extract provider payment id and approval timestamp from authorized-payment webhook/polling payloads.
- [ ] Run focused/full tests and commit `feat(payments): persistir pagamentos da assinatura`.

## Task 2: Correct cancellation semantics

**Files:**

- Modify: `facilitei-api/src/main/java/psg/facilitei/Services/AssinaturaPrestadorService.java`
- Modify: `facilitei-api/src/main/java/psg/facilitei/DTO/AssinaturaPrestadorResponseDTO.java`
- Test: `facilitei-api/src/test/java/psg/facilitei/Services/AssinaturaCancelamentoTest.java`

**Steps:**

- [ ] Write tests proving cancellation calls Mercado Pago once, marks renewal cancelled, preserves `activeUntil`, remains entitled until that instant, and becomes inactive afterwards.
- [ ] Make repeated cancellation idempotent.
- [ ] Do not clear checkout/provider identifiers required for audit and reconciliation.
- [ ] Add response fields `renewalCancelled`, `accessUntil` and a user-facing status reason.
- [ ] Run tests and commit `fix(payments): manter acesso ate o fim do periodo pago`.

## Task 3: Seven-day withdrawal refund

**Files:**

- Modify: `facilitei-api/src/main/java/psg/facilitei/Integrations/MercadoPagoClient.java`
- Create: `facilitei-api/src/main/java/psg/facilitei/DTO/WithdrawalRefundResponseDTO.java`
- Modify: `facilitei-api/src/main/java/psg/facilitei/Controller/AssinaturaPrestadorController.java`
- Modify: `facilitei-api/src/main/java/psg/facilitei/Services/AssinaturaPrestadorService.java`
- Test: `facilitei-api/src/test/java/psg/facilitei/Services/WithdrawalRefundTest.java`

**Steps:**

- [ ] Write tests for eligible request, eighth-day refusal, no approved payment, duplicated request, provider timeout and provider rejection.
- [ ] Add idempotent `POST /v1/payments/{paymentId}/refunds` client call with a stable idempotency key.
- [ ] Add authenticated `POST /api/assinaturas/prestador/arrependimento` owned by the current professional; never accept a user id from the browser.
- [ ] Calculate the seven-day window from provider-approved payment time in the configured server timezone/UTC, not account creation.
- [ ] On success, stop access immediately and record provider refund id/status.
- [ ] On uncertain provider result, mark `PENDING_RECONCILIATION`; do not issue a second blind refund. Surface the case to admin support.
- [ ] Run tests and commit `feat(payments): implementar arrependimento e estorno integral`.

## Task 4: Subscription self-service UI

**Files:**

- Modify: subscription page resolved by `rg -n "cancelar.*assinatura|Assinatura" facilitei-front/src/pages facilitei-front/src/components`
- Modify: `facilitei-front/src/types/api.ts`
- Create: `facilitei-front/src/features/subscription/subscriptionPolicy.ts`
- Test: `facilitei-front/src/features/subscription/subscriptionPolicy.test.ts`

**Steps:**

- [ ] Add pure tests for active, renewal-cancelled, withdrawal-eligible, refund-pending and expired presentation states.
- [ ] Replace ambiguous cancel copy with “Cancelar renovação”; show the exact access end date before confirmation.
- [ ] Show “Solicitar arrependimento e estorno” only when backend says it is eligible.
- [ ] Require a confirmation dialog explaining immediate plan termination after refund.
- [ ] Show protocol/status for pending reconciliation and a support link.
- [ ] Run tests/build and commit `feat(payments): adicionar autosservico de cancelamento e estorno`.

## Final verification

- [ ] Full backend/frontend suites pass.
- [ ] Cancellation never shortens an already-paid entitlement.
- [ ] One provider payment can be refunded at most once.
- [ ] Network retry cannot create duplicate refunds.
- [ ] Admin can identify a pending reconciliation without database access.
- [ ] Sandbox end-to-end: subscribe, cancel renewal, verify access, refund within seven days, verify immediate loss of paid entitlement.

