# Moderation Governance Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` (recommended) or `superpowers:executing-plans` after the privacy workflow and audit infrastructure are available.

**Goal:** Let authorized Facilitei administrators review evidence, hear affected users, make reasoned decisions, suspend accounts and handle one appeal with a complete audit trail.

**Architecture:** Support cases become governed moderation cases only when escalated. Evidence access is private and time-limited. Sanctions are separate immutable records with effective periods. Authentication checks active sanctions server-side. Decisions and appeals are visible only to participants and admins.

**Tech Stack:** Spring Boot/JPA/Flyway/Spring Security, S3 signed URLs, React/TypeScript.

**Spec:** `../specs/2026-10-29-conformidade-legal-design.md`

## Task 1: Moderation cases, participation and evidence security

**Files:**

- Create: next Flyway migration for moderation cases, participants, evidence and sanctions
- Create: `facilitei-api/src/main/java/psg/facilitei/Domain/ModerationCase.java`
- Create: `facilitei-api/src/main/java/psg/facilitei/Domain/ModerationCaseParticipant.java`
- Create: `facilitei-api/src/main/java/psg/facilitei/Domain/ModerationEvidence.java`
- Create: repositories for those entities
- Modify: `facilitei-api/src/main/java/psg/facilitei/Services/StorageService.java`
- Modify: `facilitei-api/src/main/java/psg/facilitei/Services/S3StorageService.java`
- Test: `facilitei-api/src/test/java/psg/facilitei/Services/ModerationCaseAuthorizationTest.java`

**Steps:**

- [ ] Test that only reporter, invited reported party and admin can access a case; unrelated users must receive a non-enumerating response.
- [ ] Separate public media keys from private evidence keys.
- [ ] Add private evidence upload and short-lived signed read URL generation; never store public CloudFront evidence URLs.
- [ ] Preserve file metadata/hash for integrity and audit.
- [ ] Allow admin to escalate an existing support ticket into a moderation case without copying secrets into public messages.
- [ ] Commit `feat(moderation): estruturar casos e evidencias privadas`.

## Task 2: Response window and reasoned decisions

**Files:**

- Create: `facilitei-api/src/main/java/psg/facilitei/Domain/ModerationDecision.java`
- Create: `facilitei-api/src/main/java/psg/facilitei/Services/ModerationDecisionService.java`
- Create/modify admin and participant controllers in the existing support/admin package
- Test: `facilitei-api/src/test/java/psg/facilitei/Services/ModerationDecisionServiceTest.java`

**Steps:**

- [ ] Test response deadlines, missing mandatory reason, conflict-of-state, duplicate decision and authorization.
- [ ] Require allegation summary, evidence considered, policy basis, outcome, sanction and appeal deadline.
- [ ] Let the reported user submit one response and evidence until the deadline, while allowing urgent temporary safeguards with a recorded reason.
- [ ] Make final decisions immutable; corrections append a superseding decision.
- [ ] Write administrative audit events for every state change.
- [ ] Commit `feat(moderation): registrar contraditorio e decisoes fundamentadas`.

## Task 3: Warnings, suspensions and server-side enforcement

**Files:**

- Create: `facilitei-api/src/main/java/psg/facilitei/Domain/AccountSanction.java`
- Create: `facilitei-api/src/main/java/psg/facilitei/Repository/AccountSanctionRepository.java`
- Create: `facilitei-api/src/main/java/psg/facilitei/Services/AccountSanctionService.java`
- Modify: `facilitei-api/src/main/java/psg/facilitei/Security/SessionAuthenticationFilter.java`
- Test: `facilitei-api/src/test/java/psg/facilitei/Security/SuspendedAccountIntegrationTest.java`

**Steps:**

- [ ] Test warning, temporary suspension, permanent suspension, expiry, revocation and admin-only creation.
- [ ] Enforce sanctions on every authenticated request server-side; permit logout and the appeal route for suspended users.
- [ ] Invalidate/reject existing sessions immediately after a sanction becomes effective.
- [ ] Never accept sanction target or admin identity solely from client-provided claims.
- [ ] Commit `feat(moderation): aplicar suspensoes de conta no servidor`.

## Task 4: One appeal and administrative UI

**Files:**

- Create: appeal entity/repository or append-only appeal table in the moderation migration
- Modify: moderation service/controller
- Create: admin moderation pages in the existing admin feature directory
- Create: participant case/appeal page in the authenticated area
- Test: backend appeal integration test and frontend state-model test

**Steps:**

- [ ] Test one appeal per decision, deadline enforcement, review by admin, sanction uphold/reduce/revoke and immutable outcome.
- [ ] Build mobile-first admin case list/detail with evidence, timeline, response and explicit confirmation before sanctions.
- [ ] Build participant view with allegation, their evidence/response, decision and appeal status.
- [ ] Do not expose reporter contact details to the reported user unless required and explicitly approved.
- [ ] Run backend/frontend suites and commit backend and frontend separately.

## Final verification

- [ ] Unrelated users cannot enumerate cases or evidence.
- [ ] Evidence URLs expire and objects are private.
- [ ] Every sanction has a case, reason, actor and effective period.
- [ ] Existing sessions stop working after suspension.
- [ ] Suspended users can read the decision and exercise the allowed appeal, but cannot use normal product actions.
- [ ] A second appeal is rejected idempotently.
- [ ] Admin timeline contains all decisions, evidence events and sanction changes.

