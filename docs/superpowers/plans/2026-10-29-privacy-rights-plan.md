# Privacy Rights Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` (recommended) or `superpowers:executing-plans` after subscription rights are stable.

**Goal:** Give users and non-authenticated requesters a verifiable channel for LGPD requests, data export, correction and account deletion/anonymization.

**Architecture:** Public requests start unverified and receive a single-use email link. Authenticated users can open requests directly. Admins operate a scoped queue. Deletion is an orchestrated domain service that anonymizes identity, removes unnecessary media/tokens and preserves only records with a documented retention basis.

**Tech Stack:** Spring Boot/JPA/Flyway, JavaMailSender, S3 storage service, React/TypeScript.

**Spec:** `../specs/2026-10-29-conformidade-legal-design.md`

## Task 1: Privacy request and verification workflow

**Files:**

- Create: `facilitei-api/src/main/resources/db/migration/V14__privacy_requests.sql`
- Create: `facilitei-api/src/main/java/psg/facilitei/Domain/PrivacyRequest.java`
- Create: `facilitei-api/src/main/java/psg/facilitei/Domain/PrivacyRequestMessage.java`
- Create: `facilitei-api/src/main/java/psg/facilitei/Repository/PrivacyRequestRepository.java`
- Create: `facilitei-api/src/main/java/psg/facilitei/Repository/PrivacyRequestMessageRepository.java`
- Create: `facilitei-api/src/main/java/psg/facilitei/Services/PrivacyRequestService.java`
- Create: `facilitei-api/src/main/java/psg/facilitei/Controller/PrivacyRequestController.java`
- Modify: `facilitei-api/src/main/java/psg/facilitei/Services/EmailService.java`
- Modify: `facilitei-api/src/main/java/psg/facilitei/Security/SensitiveEndpointRateLimitFilter.java`
- Modify: `facilitei-api/src/main/java/psg/facilitei/Config/SecurityConfig.java`
- Test: `facilitei-api/src/test/java/psg/facilitei/Integration/PrivacyRequestIntegrationTest.java`

**Steps:**

- [ ] Write tests for public creation, enumeration-safe response, hashed single-use token, token expiry, rate limiting, authenticated creation and unauthorized access.
- [ ] Add request types: access/export, correction, deletion, objection/review and information.
- [ ] Store only a token hash; return the same generic response whether an account exists or not.
- [ ] Send a temporary verification link using the existing transactional mail infrastructure.
- [ ] Permit only creation and token verification publicly; all request contents require a verified token, owner session or admin role.
- [ ] Commit `feat(privacy): criar canal verificavel de solicitacoes lgpd`.

## Task 2: Public request portal and admin queue

**Files:**

- Create: `facilitei-front/src/pages/PrivacyRequestPage.tsx`
- Create: `facilitei-front/src/pages/PrivacyRequestPortalPage.tsx`
- Create: `facilitei-front/src/features/privacy/privacyApi.ts`
- Modify: `facilitei-front/src/routes/index.tsx`
- Modify: privacy document/footer links
- Create: admin privacy page in the existing admin feature directory resolved by `rg --files facilitei-front/src | rg "Admin|admin"`
- Test: `facilitei-front/src/features/privacy/privacyApi.test.ts`

**Steps:**

- [ ] Test API normalization and token-safe URL handling.
- [ ] Add `/privacidade/solicitacao` and a token portal route that removes the token from visible URL/history after exchange.
- [ ] Build accessible request, conversation and status views.
- [ ] Add an admin queue restricted by backend role, not only hidden navigation.
- [ ] Configure initial admin authorization through existing `APP_ADMIN_EMAILS`; Arthur is the initial operator once his account email is included in deployment config.
- [ ] Commit `feat(privacy): adicionar portal de direitos e fila administrativa`.

## Task 3: Authenticated export and correction

**Files:**

- Create: `facilitei-api/src/main/java/psg/facilitei/Services/PersonalDataExportService.java`
- Create: `facilitei-api/src/main/java/psg/facilitei/DTO/PersonalDataExportDTO.java`
- Modify: `facilitei-api/src/main/java/psg/facilitei/Controller/PrivacyRequestController.java`
- Test: `facilitei-api/src/test/java/psg/facilitei/Services/PersonalDataExportServiceTest.java`

**Steps:**

- [ ] Define an allowlisted export contract; do not serialize JPA entities or password/token/session fields.
- [ ] Test that clients cannot export professional data and vice versa.
- [ ] Add an authenticated export endpoint and an admin-assisted export attached to a verified request.
- [ ] Reuse existing profile update paths for correction, while recording the request resolution.
- [ ] Commit `feat(privacy): exportar dados pessoais com escopo seguro`.

## Task 4: Account deletion/anonymization orchestration

**Files:**

- Add columns in a new migration following V14; do not amend a migration already applied.
- Modify: user/account entities resolved by `rg -n "class (Usuario|Cliente|Trabalhador)" facilitei-api/src/main/java`
- Create: `facilitei-api/src/main/java/psg/facilitei/Services/AccountPrivacyService.java`
- Modify: `facilitei-api/src/main/java/psg/facilitei/Security/SessionAuthenticationFilter.java`
- Modify: `facilitei-api/src/main/java/psg/facilitei/Services/StorageService.java`
- Modify: `facilitei-api/src/main/java/psg/facilitei/Services/S3StorageService.java`
- Test: `facilitei-api/src/test/java/psg/facilitei/Services/AccountPrivacyServiceTest.java`

**Steps:**

- [ ] Inventory every table referencing client/professional ids before writing the migration; document delete, anonymize and retain decisions for each.
- [ ] Write tests for ownership, repeated execution, S3 deletion failure, session refusal after deletion and retained transaction/legal records.
- [ ] Add `deletedAt`/anonymized state and ensure authentication rejects deleted accounts.
- [ ] Replace identifying fields with non-reversible placeholders, revoke reset/push/session tokens and delete profile/portfolio media that no longer has a retention purpose.
- [ ] Preserve subscription/payment/legal-acceptance records with pseudonymous account reference where needed for legal/audit duties.
- [ ] Make storage cleanup retryable; do not roll back database anonymization solely because one S3 object failed.
- [ ] Commit schema and orchestration separately.

## Task 5: Retention and audit controls

**Files:**

- Create: `facilitei-api/src/main/java/psg/facilitei/Config/RetentionProperties.java`
- Create: `facilitei-api/src/main/java/psg/facilitei/Services/RetentionCleanupService.java`
- Create: `facilitei-api/src/main/java/psg/facilitei/Domain/AdministrativeAuditEvent.java`
- Create: repository and migration for audit events
- Test: `facilitei-api/src/test/java/psg/facilitei/Services/RetentionCleanupServiceTest.java`

**Steps:**

- [ ] Configure periods per data category; do not use one blanket retention number.
- [ ] Record actor, action, target, reason, timestamp and correlation id for privacy administration without storing secret tokens.
- [ ] Add a scheduled, idempotent cleanup with dry-run metrics and safe batching.
- [ ] Document that statutory/fiscal retention periods require accountant/lawyer confirmation before live payments.
- [ ] Commit `feat(privacy): aplicar retencao e auditoria administrativa`.

## Final verification

- [ ] Public request cannot reveal whether an email has an account.
- [ ] Expired/used links cannot be replayed.
- [ ] No privacy request is visible to another user.
- [ ] Export contains expected fields and no secrets.
- [ ] Deleted account cannot authenticate; allowed historical records remain auditable.
- [ ] S3 cleanup failure is visible and retryable.
- [ ] Admin actions are audit logged.

