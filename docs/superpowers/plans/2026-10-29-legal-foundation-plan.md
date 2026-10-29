# Legal Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` (recommended) or `superpowers:executing-plans` to implement this plan task by task.

**Goal:** Publish versioned legal documents, record explicit consent and age confirmation, and allow only Mercado Pago test checkout until the operator profile is complete.

**Architecture:** Markdown documents live in backend classpath resources. A legal-document service calculates SHA-256 hashes and exposes public configuration/document endpoints. Registrations and later re-consent persist immutable acceptance records. Payment environment is a backend property with a fail-closed live-mode validator.

**Tech Stack:** Spring Boot/JPA/Flyway/MySQL, Spring Security, React/TypeScript, TanStack Query, React Markdown, Vitest.

**Spec:** `../specs/2026-10-29-conformidade-legal-design.md`

## Global constraints

- Initial operator display name: `Arthur Faria Estrela`.
- Leave CNPJ/CPF, address and official email unset until the user supplies them.
- Current deployed checkout may be tested only with Mercado Pago test credentials.
- Do not add an analytics cookie banner while the application uses only essential session, CSRF and preference storage. Revisit this when analytics/advertising is added.
- All public legal responses must be cacheable for a short period but must not expose secrets.

---

## Task 1: Backend legal-document source of truth

**Files:**

- Create: `facilitei-api/src/main/java/psg/facilitei/Config/LegalProperties.java`
- Create: `facilitei-api/src/main/java/psg/facilitei/Domain/LegalDocumentType.java`
- Create: `facilitei-api/src/main/java/psg/facilitei/DTO/LegalDocumentResponseDTO.java`
- Create: `facilitei-api/src/main/java/psg/facilitei/DTO/LegalConfigResponseDTO.java`
- Create: `facilitei-api/src/main/java/psg/facilitei/Services/LegalDocumentService.java`
- Create: `facilitei-api/src/main/java/psg/facilitei/Controller/LegalController.java`
- Create: `facilitei-api/src/main/resources/legal/terms-v1.md`
- Create: `facilitei-api/src/main/resources/legal/privacy-v1.md`
- Create: `facilitei-api/src/main/resources/legal/subscription-v1.md`
- Modify: `facilitei-api/src/main/resources/application.properties`
- Modify: `facilitei-api/src/main/java/psg/facilitei/Config/SecurityConfig.java`
- Test: `facilitei-api/src/test/java/psg/facilitei/Integration/LegalDocumentIntegrationTest.java`

**Steps:**

- [ ] Write integration tests proving `/api/legal/config` and `/api/legal/documents/{type}` are public, return versions, effective dates, SHA-256 hashes and Markdown, and reject unknown document types.
- [ ] Run `./mvnw test -Dtest=LegalDocumentIntegrationTest` and confirm the tests fail for missing endpoints.
- [ ] Implement `LegalProperties` with `operatorType`, `displayName`, `legalName`, `taxId`, `businessAddress`, `contactEmail`, `paymentsMode`, and per-document version/effective-date/reaccept fields.
- [ ] Implement `LegalDocumentService` to load immutable classpath resources and compute their hashes at startup.
- [ ] Draft the three Portuguese documents from the approved design. Clearly identify them as pre-launch drafts and avoid promising background checks or guarantees the product does not perform.
- [ ] Expose only the public DTO fields; never return payment credentials or internal file paths.
- [ ] Permit the two GET routes in `SecurityConfig`.
- [ ] Run the focused test, then the full backend suite.
- [ ] Commit as `feat(legal): publicar documentos juridicos versionados`.

## Task 2: Immutable acceptance and age confirmation

**Files:**

- Create: `facilitei-api/src/main/resources/db/migration/V12__legal_acceptances.sql`
- Create: `facilitei-api/src/main/java/psg/facilitei/Domain/LegalAcceptance.java`
- Create: `facilitei-api/src/main/java/psg/facilitei/Repository/LegalAcceptanceRepository.java`
- Create: `facilitei-api/src/main/java/psg/facilitei/DTO/LegalAcceptanceRequestDTO.java`
- Create: `facilitei-api/src/main/java/psg/facilitei/DTO/LegalStatusResponseDTO.java`
- Create: `facilitei-api/src/main/java/psg/facilitei/Services/LegalAcceptanceService.java`
- Modify: `facilitei-api/src/main/java/psg/facilitei/DTO/ClienteRequestDTO.java`
- Modify: `facilitei-api/src/main/java/psg/facilitei/DTO/TrabalhadorRequestDTO.java`
- Modify: `facilitei-api/src/main/java/psg/facilitei/Services/ClienteService.java`
- Modify: `facilitei-api/src/main/java/psg/facilitei/Services/TrabalhadorService.java`
- Modify: `facilitei-api/src/main/java/psg/facilitei/Controller/LegalController.java`
- Test: `facilitei-api/src/test/java/psg/facilitei/Services/LegalAcceptanceServiceTest.java`
- Test: `facilitei-api/src/test/java/psg/facilitei/Integration/RegistrationLegalAcceptanceIntegrationTest.java`

**Data model:** Store user id/role, document type, version, hash, accepted timestamp, IP prefix/hash, user-agent digest and an explicit `adultConfirmed` flag. Do not overwrite rows when a new version is accepted.

**Steps:**

- [ ] Write tests for valid acceptance, mismatched version/hash, missing 18+ confirmation, duplicate idempotent submission, and a material version requiring reacceptance.
- [ ] Run focused tests and confirm they fail.
- [ ] Add the Flyway table with uniqueness on user/role/document/version/hash.
- [ ] Implement transactional validation against the current `LegalDocumentService` metadata.
- [ ] Extend both registration DTOs with a structured acceptance payload and `adultConfirmed`; reject registration when required documents are absent.
- [ ] Save account plus acceptances in the same transaction.
- [ ] Add authenticated `GET /api/legal/status` and `POST /api/legal/acceptances` for existing users.
- [ ] Return `requiresReaccept` only when the active document version explicitly has that flag and the current user has not accepted it.
- [ ] Run focused and full backend tests.
- [ ] Commit as `feat(legal): registrar aceite e confirmacao de maioridade`.

## Task 3: Public legal pages and working links

**Files:**

- Modify: `facilitei-front/package.json`
- Modify: `facilitei-front/package-lock.json`
- Create: `facilitei-front/src/features/legal/legalApi.ts`
- Create: `facilitei-front/src/features/legal/legalTypes.ts`
- Create: `facilitei-front/src/features/legal/LegalDocumentPage.tsx`
- Create: `facilitei-front/src/pages/TermosPage.tsx`
- Create: `facilitei-front/src/pages/PrivacidadePage.tsx`
- Create: `facilitei-front/src/pages/AssinaturaCancelamentoPage.tsx`
- Modify: `facilitei-front/src/routes/index.tsx`
- Modify: footer component resolved by `rg -n "Termos|Privacidade" facilitei-front/src`
- Test: `facilitei-front/src/features/legal/legalApi.test.ts`

**Steps:**

- [ ] Add a failing API-client test for document loading and safe error handling.
- [ ] Add `react-markdown`; render backend Markdown without enabling raw HTML.
- [ ] Build one accessible, mobile-first document template with title, version, effective date, print action and loading/error states.
- [ ] Register `/termos`, `/privacidade` and `/assinatura-cancelamento` as public routes.
- [ ] Replace every `#` legal footer target with the correct route.
- [ ] Verify keyboard navigation, 320 px viewport, long unbroken strings and print layout.
- [ ] Run `npm test` and `npm run build`.
- [ ] Commit as `feat(legal): adicionar paginas publicas de conformidade`.

## Task 4: Registration consent and reacceptance gate

**Files:**

- Modify: `facilitei-front/src/components/register/RegisterCliente.tsx`
- Modify: `facilitei-front/src/components/register/RegisterTrabalhador.tsx`
- Modify: `facilitei-front/src/types/api.ts`
- Modify: `facilitei-front/src/store/useAuthStore.ts`
- Modify: `facilitei-front/src/components/auth/AuthBootstrap.tsx`
- Create: `facilitei-front/src/features/legal/LegalConsentFields.tsx`
- Create: `facilitei-front/src/features/legal/LegalReacceptDialog.tsx`
- Test: `facilitei-front/src/features/legal/legalConsent.test.ts`

**Steps:**

- [ ] Write pure validation tests: unchecked terms/privacy, under-18 refusal, stale version, and valid payload.
- [ ] Fetch legal metadata before enabling registration submit.
- [ ] Add separate, non-prechecked controls for required documents and 18+ confirmation, with links opening each public page.
- [ ] Send exact versions and hashes in both registration requests.
- [ ] On authenticated bootstrap, fetch legal status and block state-changing app actions with a non-dismissible reaccept dialog when required; keep logout and document viewing available.
- [ ] Add a safe retry path if legal configuration is temporarily unavailable.
- [ ] Run tests/build and manually verify both account types on mobile.
- [ ] Commit as `feat(legal): exigir consentimento explicito no cadastro`.

## Task 5: Test-payment mode and live-mode fail-closed guard

**Files:**

- Modify: `facilitei-api/src/main/java/psg/facilitei/Config/LegalProperties.java`
- Modify: Mercado Pago configuration class resolved by `rg -n "MERCADOPAGO_ACCESS_TOKEN|mercadopago.access" facilitei-api/src/main`
- Modify: `facilitei-api/src/main/java/psg/facilitei/Services/AssinaturaPrestadorService.java`
- Modify: `facilitei-api/src/main/java/psg/facilitei/DTO/AssinaturaPrestadorResponseDTO.java`
- Test: `facilitei-api/src/test/java/psg/facilitei/Services/PaymentEnvironmentGuardTest.java`
- Modify: subscription page/component resolved by `rg -n "cobrancaHabilitada|checkoutUrl" facilitei-front/src`
- Modify: `facilitei-front/src/types/api.ts`
- Test: frontend subscription view-model test beside the resolved component

**Steps:**

- [ ] Write backend tests proving `TEST` accepts only the dedicated test token and `LIVE` fails startup/checkout when identity fields or live token are missing.
- [ ] Add explicit `LEGAL_PAYMENTS_MODE=TEST|LIVE`, `MERCADOPAGO_TEST_ACCESS_TOKEN` and `MERCADOPAGO_LIVE_ACCESS_TOKEN` configuration. Keep the old token variable only as a temporary logged deprecation in local development, never as an automatic live fallback.
- [ ] Require current subscription-document acceptance before creating checkout.
- [ ] Add `paymentMode`/`testEnvironment` to the subscription response.
- [ ] Display an unmistakable test-payment banner before and after redirect to Mercado Pago; do not imply that a real paid plan was purchased.
- [ ] Document the Railway variables without recording secret values in Git.
- [ ] Run backend tests, frontend tests/build and a deployed test checkout.
- [ ] Commit backend and frontend separately: `feat(payments): bloquear cobranca real sem cadastro legal` and `feat(payments): sinalizar checkout de teste`.

## Final verification

- [ ] `facilitei-api`: `./mvnw test` passes.
- [ ] `facilitei-front`: `npm test -- --run` and `npm run build` pass.
- [ ] New database migrates from an empty schema and from the current V11 schema.
- [ ] Existing user can log in, is prompted for required reacceptance, and can log out.
- [ ] New client and professional registration record all required acceptances.
- [ ] Public legal pages work without login.
- [ ] `LIVE` cannot start or create checkout with incomplete operator identity.
- [ ] `TEST` checkout works on the deployed site with no real charge.

