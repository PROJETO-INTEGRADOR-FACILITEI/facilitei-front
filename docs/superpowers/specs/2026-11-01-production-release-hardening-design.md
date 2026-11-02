# Production Release Hardening Design

## Intent

Consolidate the legal and password work into a deployable release, provide a clear administrator bootstrap through `APP_ADMIN_EMAILS`, and close the two operational gaps that can be solved in code now: general support requests and enforceable account suspension.

## Goals

- Keep legal documents, acceptance records, payment environment guards, and password-strength guidance intact.
- Add `SUPORTE` as a first-class support case type so ordinary account, access, and billing questions are not mislabeled as reports.
- Let an administrator suspend or reactivate the reported account from a case, with a required reason and an auditable history entry.
- Reject new logins and invalidate existing authenticated sessions for suspended accounts.
- Document `APP_ADMIN_EMAILS` consistently for local Docker and production deployment without committing a real production operator email.
- Merge verified front-end and API branches into `main` and push both repositories.

## Non-goals

- Receiving Zoho inbox messages as tickets; this requires an inbound-mail provider/webhook decision and credentials.
- Publishing a CNPJ, legal name, or address before Arthur supplies those values.
- Automatically making punitive decisions. A human administrator remains responsible for evidence review and the written conclusion.

## Constraints

- MySQL schema changes use a new Flyway migration and must preserve existing accounts as active.
- Suspension cannot target the acting administrator or another configured administrator.
- Administrative decisions remain available only under `/api/admin/**` and require `ROLE_ADMIN`.
- Production administrator emails are supplied only through `APP_ADMIN_EMAILS`.

## Approaches

1. **Case-linked enforcement (selected):** add suspend/reactivate actions to the existing case decision flow. This keeps evidence, actor, reason, and account action in one audit trail and matches how the current admin UI works.
2. Separate user-management console: more flexible, but creates another operational surface and loses the direct evidence-to-decision relationship for this release.
3. Configuration-only blocklist: fast but not auditable, requires deploys for every action, and cannot be safely operated by support staff.

## Design

`Usuario` gains an account status, suspension timestamp, and reason. Flyway defaults all existing rows to `ACTIVE`. Authentication checks the status during login/session restoration, while the session filter rechecks the current user on authenticated requests so an already logged-in suspended account loses access immediately.

The support update contract gains explicit suspend/reactivate flags. The service validates the case has a reported user, requires a written conclusion as the reason, prevents administrators from targeting themselves or configured admins, updates the user, and adds a dedicated audit event. The case detail exposes suspension state so the admin UI renders the correct action.

`SUPORTE` joins the existing `DENUNCIA` and `DISPUTA` enum. It becomes the default generic path in the support center, permits an optional service and no reported user, and appears in labels and admin filters.

Deployment templates expose `APP_ADMIN_EMAILS` but keep the production value empty. The README explains that each value must match an existing Facilitei login and that a new login is required after configuration changes.

