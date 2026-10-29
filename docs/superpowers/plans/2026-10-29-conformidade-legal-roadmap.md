# Facilitei Legal Compliance Roadmap

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` (recommended) or `superpowers:executing-plans` to implement each linked plan. Do not start a later phase before the previous phase passes its acceptance gate.

**Goal:** Prepare Facilitei for controlled public testing now and for real subscription charges after the operator's legal identity and contact details are complete.

**Architecture:** The backend is the source of truth for legal documents, their versions, user acceptances, payment environment and administrative decisions. The frontend renders that state and never infers legal eligibility locally.

**Tech Stack:** Spring Boot 3.4, Java 21, Spring Security, JPA/Flyway, MySQL, React 19, TypeScript, Vite, TanStack Query, Zustand, Vitest.

**Spec:** `../specs/2026-10-29-conformidade-legal-design.md`

## Non-negotiable constraints

- Keep production checkout in `TEST` until legal name, CPF/CNPJ, business address and support/privacy email are complete and reviewed.
- Never silently upgrade `TEST` to `LIVE` because credentials changed.
- Existing users and historical subscriptions must remain readable during migrations.
- Legal documents are drafts for lawyer/accountant review; do not label them as professional legal advice.
- Use explicit document versions and hashes. Never infer consent from account creation alone.
- Use server-side authorization for every privacy, refund and moderation operation.
- Do not expose AWS keys, Mercado Pago tokens, evidence files or verification tokens to the frontend or logs.

## Delivery order

1. [Foundation, legal documents and consent](./2026-10-29-legal-foundation-plan.md)
2. [Subscription cancellation and withdrawal refund](./2026-10-29-subscription-rights-plan.md)
3. [Privacy requests, export and account deletion](./2026-10-29-privacy-rights-plan.md)
4. [Evidence review, sanctions and appeals](./2026-10-29-moderation-governance-plan.md)

## Release gates

### Gate A — public test environment

- Public pages for terms, privacy and subscription rules are reachable.
- Registration records explicit acceptance and 18+ confirmation.
- Checkout shows a persistent test-environment warning.
- Backend rejects `LIVE` startup while operator profile is incomplete.
- Footer contains working legal and privacy-request links.

### Gate B — real charges

- Gate A is satisfied.
- Cancellation preserves access until the paid period ends.
- Applicable seven-day withdrawal refunds are idempotent and auditable.
- Operator identity, address and official email are complete.
- Mercado Pago live credentials are isolated from test credentials.
- Lawyer and accountant have reviewed the documents and fiscal flow.
- A small real-value end-to-end transaction has been verified and refunded.

### Gate C — public launch

- Privacy request and deletion workflow is operational.
- Evidence, sanctions and appeal flow is operational.
- Admin actions produce immutable audit records.
- Retention periods are configured and documented.
- Incident-response owner and contact channel are defined.

## Commit strategy

Keep commits reversible and single-purpose. Prefer this order:

1. backend schema and domain tests;
2. backend endpoints and authorization;
3. frontend contracts and client tests;
4. frontend pages and flows;
5. configuration/docs;
6. end-to-end verification.

Do not combine database migration, unrelated UI redesign and production deployment in one commit.

