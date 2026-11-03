# UI Authentication, Support and Mail Sender Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Melhorar senha, contraste e posição do suporte no front e permitir que a API envie e-mails como `contato@facilitei.online`.

**Architecture:** O front ganha um `PasswordInput` que compõe o `Input` existente e centraliza o estado de visibilidade. A navegação separa destinos principais de utilitários sem mudar rotas. A API injeta o remetente configurável no `EmailService`, mantendo autenticação SMTP independente.

**Tech Stack:** React 19, TypeScript, Tailwind CSS, Vitest, Testing Library, Spring Boot 3, Java 21, JUnit 5, Mockito.

**Spec:** `docs/superpowers/specs/2026-11-02-ui-auth-support-polish-design.md`

## Global Constraints

- Trabalhar somente nas branches locais `feat/ui-auth-support-polish` dos repositórios front e API.
- Não fazer push.
- Preservar rotas, contratos HTTP e validações atuais.
- Manter acessibilidade de teclado, rótulos de leitor de tela e áreas de toque de pelo menos 44px.
- `MAIL_USERNAME` autentica no SMTP; `MAIL_FROM` define apenas o remetente visível.

## Review Focus

- Alternar a senha não pode perder valor, foco, `autocomplete` ou atributos de validação.
- O botão de visibilidade precisa anunciar corretamente mostrar/ocultar e expor `aria-pressed`.
- Usuários não autenticados não devem ver o atalho privado de suporte.
- O menu mobile deve manter todos os destinos principais após remover suporte da barra inferior.
- `MAIL_FROM` vazio deve usar `MAIL_USERNAME` sem produzir remetente inválido.

---

### Task 1: Campo de senha reutilizável

**Files:**
- Create: `src/components/ui/PasswordInput.tsx`
- Create: `src/components/ui/PasswordInput.test.tsx`
- Modify: `src/components/ui/Input.tsx`
- Modify: `src/components/ui/Icons.tsx`
- Modify: `src/pages/LoginPage.tsx`
- Modify: `src/components/register/RegisterCliente.tsx`
- Modify: `src/components/register/RegisterTrabalhador.tsx`
- Modify: `package.json`
- Modify: `package-lock.json`

**Interfaces:**
- Produces: `PasswordInput(props: InputProps): JSX.Element`, compatível com as propriedades atuais de `Input`.

- [ ] **Step 1: Adicionar o teste falho do toggle** cobrindo tipo inicial `password`, clique para `text`, segundo clique para `password`, preservação do valor e rótulos/`aria-pressed`.
- [ ] **Step 2: Rodar `npm test -- src/components/ui/PasswordInput.test.tsx`** e confirmar falha porque o componente ainda não existe.
- [ ] **Step 3: Implementar adornamento no `Input`, ícones vetoriais de olho e `PasswordInput`** sem duplicar o estilo base do campo.
- [ ] **Step 4: Substituir os três campos solicitados** no login e nos cadastros de cliente e profissional.
- [ ] **Step 5: Rodar o teste focal** e confirmar aprovação.

### Task 2: Contraste explícito do card da home

**Files:**
- Create: `src/pages/HomePage.test.tsx`
- Modify: `src/pages/HomePage.tsx`

**Interfaces:**
- Consumes: texto existente “Escolha com mais contexto”.

- [ ] **Step 1: Adicionar teste falho** exigindo fundo claro opaco e cores explícitas de alto contraste no título e subtítulo.
- [ ] **Step 2: Rodar o teste focal** e confirmar que as classes atuais não atendem ao contrato.
- [ ] **Step 3: Aplicar fundo opaco, borda e texto verde-escuro explícito** sem depender dos tokens do tema.
- [ ] **Step 4: Rodar o teste focal** e confirmar aprovação.

### Task 3: Suporte como utilitário

**Files:**
- Create: `src/components/layout/navigation.test.ts`
- Create: `src/components/layout/navigation.ts`
- Modify: `src/components/layout/Header.tsx`
- Modify: `src/components/layout/MobilePanelNav.tsx`

**Interfaces:**
- Produces: funções puras para links principais e links da barra mobile; suporte fica fora dessas listas.

- [ ] **Step 1: Adicionar testes falhos** comprovando ausência de suporte nas listas principais, quatro itens mobile e presença do destino utilitário autenticado.
- [ ] **Step 2: Rodar o teste focal** e confirmar falha pela ausência do novo modelo de navegação.
- [ ] **Step 3: Extrair a configuração de navegação** e renderizar “Ajuda e suporte” próximo às notificações no desktop e em bloco separado no menu mobile.
- [ ] **Step 4: Ajustar a barra inferior para quatro colunas** e manter Perfil/Admin conforme o usuário.
- [ ] **Step 5: Rodar o teste focal** e confirmar aprovação.

### Task 4: Remetente configurável do Zoho

**Files (repositório `facilitei-api`):**
- Create: `src/test/java/psg/facilitei/Services/EmailServiceTest.java`
- Modify: `src/main/java/psg/facilitei/Services/EmailService.java`
- Modify: `src/main/resources/application.properties`
- Modify: `.env.example`
- Modify: `docker-compose.yml`
- Modify: `render.yaml`

**Interfaces:**
- Consumes: `MAIL_USERNAME` e novo `MAIL_FROM`.
- Produces: todos os `SimpleMailMessage` com `from` igual a `MAIL_FROM`, usando `MAIL_USERNAME` como fallback.

- [ ] **Step 1: Adicionar teste falho** capturando mensagens de recuperação e decisão e exigindo `from=contato@facilitei.online`.
- [ ] **Step 2: Rodar `./mvnw test -Dtest=EmailServiceTest`** e confirmar falha antes da implementação.
- [ ] **Step 3: Implementar injeção por construtor e criação centralizada da mensagem** com remetente não vazio.
- [ ] **Step 4: Expor `MAIL_FROM` nos arquivos de configuração e deploy**, com fallback para `MAIL_USERNAME`.
- [ ] **Step 5: Rodar o teste focal** e confirmar aprovação.

### Task 5: Verificação e commits locais

**Files:** todos os arquivos alterados nas duas branches.

- [ ] **Step 1: Rodar no front `npm test`, `npm run lint` e `npm run build`.**
- [ ] **Step 2: Rodar na API `./mvnw test`.**
- [ ] **Step 3: Conferir responsividade e estados claro/escuro do front local.**
- [ ] **Step 4: Revisar `git diff --check` e `git status` nos dois repositórios.**
- [ ] **Step 5: Criar um commit local no front e um commit local na API; não fazer push.**
