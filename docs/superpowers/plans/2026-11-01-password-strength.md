# Password Strength Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Adicionar um indicador de força de senha e impedir senhas comuns, mantendo o limite de 12 a 72 caracteres nos cadastros e na redefinição de senha.

**Architecture:** O backend terá uma política central e será a autoridade final para tamanho e bloqueio de senhas comuns. O frontend usará `zxcvbn-ts` localmente para orientar a pessoa, uma pequena lista equivalente para bloquear escolhas óbvias antes do envio e um único componente acessível reutilizado nos três fluxos.

**Tech Stack:** Spring Boot 3/Java/JUnit 5/Mockito, React 19/TypeScript/Vitest/Tailwind CSS, `@zxcvbn-ts/core`, `@zxcvbn-ts/language-common`, `@zxcvbn-ts/language-pt-br`.

**Spec:** `../specs/2026-11-01-password-strength-design.md`

## Global Constraints

- Manter o limite obrigatório de 12 a 72 caracteres.
- Não exigir maiúscula, minúscula, número ou símbolo.
- Não enviar a senha nem a avaliação de força para terceiros.
- Não registrar a senha em logs, telemetria ou mensagens de erro.
- Permitir colar, preenchimento automático e frases-senha.
- Usar texto e semântica acessível além de cor para indicar força.
- O backend é a fonte final da aceitação da senha.

## Review Focus

- Senha com exatamente 12 e exatamente 72 caracteres deve ser aceita quando não estiver na lista de bloqueio; coberto nas Tasks 1 e 2.
- Senha com 11 ou 73 caracteres deve ser rejeitada com a mensagem de tamanho; coberto nas Tasks 1, 2 e 4.
- Variações óbvias de `facilitei`, `senha` e sequências de teclado devem ser bloqueadas mesmo com caixa, símbolos ou substituições simples; coberto nas Tasks 1 e 2.
- Frases-senha com espaços e sem caracteres especiais devem continuar aceitas; coberto nas Tasks 1 e 2.
- Nome e e-mail informados pelo usuário devem afetar somente o medidor local, sem vazar dados nem criar uma regra diferente no backend; coberto nas Tasks 2 e 4.

---

### Task 1: Política central de senha no backend

**Files:**

- Create: `facilitei-api/src/main/java/psg/facilitei/Services/PasswordPolicyService.java`
- Create: `facilitei-api/src/test/java/psg/facilitei/Services/PasswordPolicyServiceTest.java`
- Modify: `facilitei-api/src/main/java/psg/facilitei/Services/ClienteService.java`
- Modify: `facilitei-api/src/main/java/psg/facilitei/Services/TrabalhadorService.java`
- Modify: `facilitei-api/src/main/java/psg/facilitei/Services/PasswordResetService.java`
- Modify: `facilitei-api/src/test/java/psg/facilitei/Services/PasswordResetServiceTest.java`
- Modify: `facilitei-api/src/test/java/psg/facilitei/Services/ClienteServiceTest.java`
- Create: `facilitei-api/src/test/java/psg/facilitei/Services/TrabalhadorServicePasswordPolicyTest.java`
- Modify: `facilitei-api/src/test/java/psg/facilitei/Services/TrabalhadorServiceListagemTest.java`
- Modify: `facilitei-api/src/test/java/psg/facilitei/Services/TrabalhadorAssinaturaFiltroTest.java`

**Interfaces:**

- Produces: `PasswordPolicyService.validate(String password): void`, throwing `BusinessRuleException` with either `A senha deve ter entre 12 e 72 caracteres.` or `Escolha uma senha menos comum e mais difícil de adivinhar.`.
- Consumes: registration and reset services call `validate` immediately before hashing a new password.

- [ ] **Step 1: Write the failing policy tests**

Add tests named `aceitaLimitesEFraseSenha`, `rejeitaComprimentoForaDoIntervalo`, `rejeitaSenhasComuns` and `rejeitaVariacoesDoNomeDoProduto`. Assert acceptance of 12/72-character non-common values and `cafe azul perto da janela`; assert rejection of 11/73 characters, `senha12345678`, `qwertyuiop12`, `facilitei1234` and simple case/leet variants.

- [ ] **Step 2: Run the focused test and confirm it fails**

Run from `facilitei-api`: `.\mvnw.cmd test -Dtest=PasswordPolicyServiceTest`.
Expected: FAIL because `PasswordPolicyService` does not exist.

- [ ] **Step 3: Implement `PasswordPolicyService.validate(String): void`**

Use a small immutable local blocklist plus a private canonicalization that lowercases with `Locale.ROOT`, removes separators and recognizes only the common substitutions needed by the tests. Do not hash, persist, log or expose the password.

- [ ] **Step 4: Run the policy test and confirm it passes**

Run: `.\mvnw.cmd test -Dtest=PasswordPolicyServiceTest`.
Expected: PASS.

- [ ] **Step 5: Write failing integration-through-service tests**

Extend `PasswordResetServiceTest` to assert that a blocked password is rejected before `PasswordHashService.hash`. Extend `ClienteServiceTest` and create `TrabalhadorServicePasswordPolicyTest` to prove both registration paths call the same policy before hashing.

- [ ] **Step 6: Wire the policy into every password creation/change path**

Inject `PasswordPolicyService` into `ClienteService`, `TrabalhadorService` and `PasswordResetService`. Call it for client creation, professional creation, client password update when present, and password reset. Add `@Mock PasswordPolicyService` to the Mockito tests and `@MockBean PasswordPolicyService` to both `@DataJpaTest` classes that import `TrabalhadorService`.

- [ ] **Step 7: Run focused and full backend tests**

Run: `.\mvnw.cmd test -Dtest=PasswordPolicyServiceTest,PasswordResetServiceTest,ClienteServiceTest,TrabalhadorServicePasswordPolicyTest,TrabalhadorServiceListagemTest,TrabalhadorAssinaturaFiltroTest`.
Expected: PASS.

Run: `.\mvnw.cmd test`.
Expected: all backend tests PASS.

- [ ] **Step 8: Commit the backend policy**

```bash
git add src/main/java/psg/facilitei/Services/PasswordPolicyService.java src/main/java/psg/facilitei/Services/ClienteService.java src/main/java/psg/facilitei/Services/TrabalhadorService.java src/main/java/psg/facilitei/Services/PasswordResetService.java src/test/java
git commit -m "feat(auth): bloquear senhas comuns"
```

### Task 2: Avaliação local de força no frontend

**Files:**

- Modify: `facilitei-front/package.json`
- Modify: `facilitei-front/package-lock.json`
- Create: `facilitei-front/src/features/auth/passwordStrength.ts`
- Create: `facilitei-front/src/features/auth/passwordStrength.test.ts`

**Interfaces:**

- Produces: `PasswordStrengthLevel = "empty" | "incomplete" | "weak" | "reasonable" | "strong"`.
- Produces: `PasswordStrengthResult = { level, score, label, message, isAllowed }`.
- Produces: `evaluatePassword(password: string, userInputs?: string[]): PasswordStrengthResult`.
- Produces: `validatePassword(password: string): string | null` using the same size and blocked-password messages as the backend.

- [ ] **Step 1: Write the failing evaluator tests**

Assert empty/incomplete states, the 12/72 boundaries, rejection of the same canonical blocked samples from Task 1, acceptance of `cafe azul perto da janela`, strength labels for representative weak/reasonable/strong values and the effect of `userInputs` containing a name or e-mail.

- [ ] **Step 2: Run the test and confirm it fails**

Run from `facilitei-front`: `npm test -- src/features/auth/passwordStrength.test.ts`.
Expected: FAIL because the module does not exist.

- [ ] **Step 3: Add the local estimator dependencies**

Run: `npm install @zxcvbn-ts/core @zxcvbn-ts/language-common @zxcvbn-ts/language-pt-br`.
Expected: `package.json` and `package-lock.json` contain compatible current versions.

- [ ] **Step 4: Implement the evaluator and validation interfaces**

Instantiate `ZxcvbnFactory` once with common keyboard graphs, the common and Brazilian Portuguese dictionaries/translations, and product terms such as `facilitei`. Map scores 0–1 to `weak`, 2–3 to `reasonable`, and 4 to `strong`; before 12 characters return `incomplete`. `isAllowed` is true only for 12–72 characters not present in the local canonical blocklist.

- [ ] **Step 5: Run the evaluator tests and confirm they pass**

Run: `npm test -- src/features/auth/passwordStrength.test.ts`.
Expected: PASS.

- [ ] **Step 6: Commit the evaluator**

```bash
git add package.json package-lock.json src/features/auth/passwordStrength.ts src/features/auth/passwordStrength.test.ts
git commit -m "feat(auth): avaliar forca da senha localmente"
```

### Task 3: Componente visual acessível

**Files:**

- Create: `facilitei-front/src/features/auth/PasswordStrengthMeter.tsx`
- Create: `facilitei-front/src/features/auth/PasswordStrengthMeter.test.tsx`

**Interfaces:**

- Consumes: `evaluatePassword` and `PasswordStrengthResult` from Task 2.
- Produces: `PasswordStrengthMeter({ password, userInputs?, id }: { password: string; userInputs?: string[]; id: string }): JSX.Element`.

- [ ] **Step 1: Write the failing render tests**

Use `renderToStaticMarkup` to assert the minimum-length guidance, the labels `Fraca`, `Razoável` and `Forte`, `role="progressbar"`, an accessible value and a text suggestion that does not expose the password.

- [ ] **Step 2: Run the component test and confirm it fails**

Run: `npm test -- src/features/auth/PasswordStrengthMeter.test.tsx`.
Expected: FAIL because the component does not exist.

- [ ] **Step 3: Implement the mobile-first meter**

Render three compact segments, the textual label and one actionable suggestion. Use the existing dark/accent Tailwind tokens, `aria-live="polite"`, `role="progressbar"` and a stable `id` for `aria-describedby`. Return the minimum-length guidance without showing a misleading strength level until 12 characters are reached.

- [ ] **Step 4: Run the component test and confirm it passes**

Run: `npm test -- src/features/auth/PasswordStrengthMeter.test.tsx`.
Expected: PASS.

- [ ] **Step 5: Commit the component**

```bash
git add src/features/auth/PasswordStrengthMeter.tsx src/features/auth/PasswordStrengthMeter.test.tsx
git commit -m "feat(auth): adicionar medidor acessivel de senha"
```

### Task 4: Aplicar a política aos cadastros e à redefinição

**Files:**

- Modify: `facilitei-front/src/components/register/RegisterCliente.tsx`
- Modify: `facilitei-front/src/components/register/RegisterTrabalhador.tsx`
- Modify: `facilitei-front/src/components/register/RegisterTrabalhador.test.ts`
- Create: `facilitei-front/src/components/register/RegisterCliente.test.ts`
- Modify: `facilitei-front/src/pages/ResetPasswordPage.tsx`
- Create: `facilitei-front/src/pages/ResetPasswordPage.test.ts`

**Interfaces:**

- Consumes: `validatePassword` from Task 2 and `PasswordStrengthMeter` from Task 3.
- Produces: all three forms show identical guidance and stop locally only on size or the explicit blocked list; zxcvbn score otherwise remains guidance.

- [ ] **Step 1: Write failing form-validation tests**

Extend the professional test and add pure client/reset validation tests for 11, 12, 72 and 73 characters, blocked samples and an accepted passphrase. Assert specific messages instead of the generic `Preencha os dados corretamente.` for password failures.

- [ ] **Step 2: Run the form tests and confirm they fail**

Run: `npm test -- src/components/register/RegisterTrabalhador.test.ts src/components/register/RegisterCliente.test.ts src/pages/ResetPasswordPage.test.ts`.
Expected: FAIL for the new shared-policy expectations.

- [ ] **Step 3: Use the shared validator in every submit/next guard**

Replace duplicated length checks with `validatePassword`. Preserve the existing name/e-mail validation order and show `Escolha uma senha menos comum e mais difícil de adivinhar.` when appropriate.

- [ ] **Step 4: Render the meter below each new-password field**

Pass the current name and e-mail as `userInputs` in registrations. Add `minLength={12}`, `maxLength={72}`, `autoComplete="new-password"`, `required` and a combined `aria-describedby` in client registration and reset where missing. Do not change the login password field.

- [ ] **Step 5: Run the form tests and confirm they pass**

Run: `npm test -- src/components/register/RegisterTrabalhador.test.ts src/components/register/RegisterCliente.test.ts src/pages/ResetPasswordPage.test.ts`.
Expected: PASS.

- [ ] **Step 6: Run the complete frontend verification**

Run: `npm test -- --run`.
Expected: all frontend tests PASS.

Run: `npm run build`.
Expected: TypeScript and the PWA production build complete successfully.

- [ ] **Step 7: Commit the form integration**

```bash
git add src/components/register src/pages/ResetPasswordPage.tsx src/pages/ResetPasswordPage.test.ts src/features/auth
git commit -m "feat(auth): orientar forca da senha nos formularios"
```

### Task 5: Verificação integrada no Docker

**Files:**

- Verify only: `docker-compose.legal-test.yml`

**Interfaces:**

- Consumes: backend and frontend artifacts from Tasks 1–4.
- Produces: test environment at `http://localhost:8080` with the API at `http://localhost:8081`.

- [ ] **Step 1: Rebuild and start the legal test stack**

Run from the workspace root: `docker compose -f docker-compose.legal-test.yml up -d --build`.
Expected: frontend, API and database containers become healthy/running.

- [ ] **Step 2: Verify the three user flows**

Check client registration, professional registration and reset-password UI at 320 px and desktop widths. Confirm the meter updates while typing, blocked passwords never submit, a 12-character acceptable password advances, and a passphrase works without numbers or symbols.

- [ ] **Step 3: Verify API enforcement outside the browser**

Submit a blocked 12+ character password to each applicable endpoint and confirm HTTP 400 with the clear policy message; confirm an allowed password reaches the normal next behavior.

- [ ] **Step 4: Run final repository checks**

Run backend `.\mvnw.cmd test`, frontend `npm test -- --run`, frontend `npm run build`, and `git diff --check` in both repositories.
Expected: all commands succeed and neither worktree contains unintended changes.
