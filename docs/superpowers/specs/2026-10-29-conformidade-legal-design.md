# Conformidade Legal do Facilitei — Design

**Data:** 29 de outubro de 2026  
**Status:** aguardando aprovação  
**Escopo:** `facilitei-front` e `facilitei-api`

## Intenção

Preparar o Facilitei para um lançamento juridicamente mais seguro no Brasil, com transparência para clientes e profissionais, prova de aceite dos documentos, exercício de direitos de privacidade e regras coerentes para assinatura, moderação e disputas.

Arthur Faria Estrela será exibido como responsável provisório. E-mail público, documento, endereço e dados empresariais permanecerão ausentes da configuração até serem fornecidos. Enquanto a identificação legal estiver incompleta, o site publicado poderá executar o checkout do Mercado Pago apenas em modo de teste, sem cobrança real. A passagem para cobrança real exigirá preenchimento da identidade empresarial e confirmação explícita da configuração.

Os textos produzidos serão minutas operacionais baseadas no produto real e deverão passar por revisão de advogado e contador antes da ativação de pagamentos reais.

## Objetivos

- Publicar Termos de Uso, Política de Privacidade e Política de Assinatura, Cancelamento e Reembolso.
- Restringir a plataforma a pessoas com 18 anos ou mais.
- Informar claramente o papel de intermediação do Facilitei e seus limites.
- Permitir que o Facilitei analise evidências, ouça as partes, decida administrativamente e aplique advertência ou suspensão.
- Registrar, de forma versionada, os aceites obrigatórios no cadastro e antes do checkout.
- Disponibilizar canal público para solicitações de privacidade mesmo quando o usuário não consegue entrar na conta.
- Preparar uma configuração central para receber razão social, CNPJ, endereço e e-mail sem reescrever as páginas.
- Tornar cancelamento e arrependimento compatíveis com a regra definida para o produto.
- Documentar categorias de dados, finalidades, bases legais, compartilhamentos, retenção e direitos dos titulares.

## Não objetivos

- Emitir parecer jurídico ou substituir revisão profissional.
- Validar antecedentes, documentos profissionais ou capacidade técnica dos prestadores.
- Processar o pagamento do serviço contratado entre cliente e profissional.
- Transformar a decisão administrativa do Facilitei em arbitragem ou decisão judicial.
- Adicionar publicidade, analytics ou cookies de marketing nesta fase.
- Reformular todo o sistema de suporte existente.

## Restrições e decisões já tomadas

- Abordagem escolhida: estrutura legal configurável, com backend como fonte pública de configuração e versão.
- Responsável provisório: Arthur Faria Estrela, pessoa física.
- Cadastro permitido apenas para maiores de 18 anos.
- O Facilitei poderá analisar evidências, garantir oportunidade básica de resposta, registrar uma decisão e suspender usuários.
- Cancelar a assinatura interrompe a próxima renovação, mas preserva o acesso até o fim do período já pago.
- Arrependimento solicitado dentro dos primeiros sete dias da contratação, quando aplicável, gera estorno integral e término imediato do plano.
- Checkout continuará testável no próprio site publicado, usando credenciais de teste e sinalização ostensiva de ambiente de teste.
- Cobrança real não poderá ser ativada enquanto a configuração legal obrigatória estiver incompleta.
- O e-mail público será preenchido depois. Nenhum e-mail fictício será exibido.

## Abordagens consideradas

### 1. Estrutura legal configurável — escolhida

Uma configuração pública central alimenta todas as páginas e gates. Aceites são persistidos no backend e vinculados à versão e ao hash do documento. CNPJ, razão social, endereço e contato podem ser adicionados posteriormente sem alterar o conteúdo funcional das telas.

**Vantagens:** consistência, rastreabilidade e mudança simples de pessoa física para pessoa jurídica.  
**Custo:** exige alterações coordenadas no front, backend e banco.

### 2. Textos fixos provisórios — descartada

Seria mais rápida, mas repetiria dados em vários arquivos, tornaria a migração para CNPJ sujeita a erros e não resolveria a prova de aceite.

### 3. Páginas informativas sem aceite persistido — descartada

Entregaria transparência parcial, porém sem comprovação de qual versão foi aceita e sem gate para usuários existentes.

## Arquitetura

### Configuração legal pública

O backend exporá `GET /api/legal/config`, sem autenticação, contendo somente dados destinados à publicação:

- `operatorType`: `INDIVIDUAL` ou `COMPANY`;
- `displayName`;
- `legalName`, `taxId`, `businessAddress` e `contactEmail`, todos opcionais enquanto pendentes;
- `profileComplete`;
- `paymentsMode`: `TEST` ou `LIVE`;
- versões e hashes atuais de Termos, Privacidade e Assinatura;
- indicador `requiresReaccept` por versão;
- data de vigência de cada documento;
- indicação de que a plataforma aceita somente maiores de 18 anos.

Os valores virão de variáveis de ambiente do backend. O modo `LIVE` falhará de forma segura na inicialização se nome/razão social, CNPJ, endereço e e-mail não estiverem completos. O modo `TEST` continuará disponível no domínio publicado e será exibido no checkout e na página da assinatura.

### Documentos públicos

Serão criadas rotas públicas:

- `/termos`;
- `/privacidade`;
- `/assinatura-cancelamento`;
- `/privacidade/solicitacao`.

Cada página exibirá versão, data de vigência e identificação disponível do operador. Campos pendentes não receberão texto fictício. Enquanto `profileComplete=false`, haverá um aviso de pré-lançamento/testes e não será afirmado que a operação está regularizada para cobrança real.

### Conteúdo dos Termos

Os Termos cobrirão:

- elegibilidade de 18 anos ou mais;
- criação, segurança e encerramento de conta;
- papel do Facilitei como plataforma de conexão;
- contratação e pagamento do serviço diretamente entre as partes;
- ausência atual de validação documental e de antecedentes;
- deveres de clientes e profissionais;
- conteúdo de perfil, portfólio, avaliações e licença limitada necessária à exibição;
- conteúdo e comportamento proibidos;
- denúncias, disputas, oportunidade de resposta, análise de evidências e decisão administrativa;
- advertência, limitação, suspensão e exclusão, com justificativa e possibilidade de contestação interna;
- preservação do direito de recorrer ao Procon, Judiciário e autoridades;
- propriedade intelectual, disponibilidade do sistema e limites de responsabilidade permitidos em lei;
- alterações dos documentos e novo aceite em mudanças materiais;
- legislação brasileira, sem retirar o foro legalmente assegurado ao consumidor.

### Conteúdo de Privacidade e Cookies

A Política de Privacidade descreverá:

- dados cadastrais, endereço, foto, perfil profissional, portfólio, solicitações, serviços, chat, avaliações, suporte, notificações, segurança e pagamentos;
- finalidades e bases legais separadas por atividade: execução de contrato, obrigação legal, exercício regular de direitos, segurança, legítimo interesse documentado e consentimento somente quando realmente necessário;
- dados públicos do perfil e controles disponíveis;
- compartilhamento com Mercado Pago, AWS/S3/CloudFront, Railway, provedores de e-mail e web push;
- possibilidade de processamento internacional e salvaguardas contratuais aplicáveis;
- cookies essenciais de sessão e CSRF e armazenamento local de preferência de tema;
- ausência atual de cookies de publicidade e analytics, portanto sem banner de consentimento nesta fase;
- direitos de confirmação, acesso, correção, portabilidade quando regulamentada, oposição, revisão, anonimização, bloqueio e eliminação nos casos aplicáveis;
- canal público de solicitação e futura inclusão do e-mail;
- regras para incidentes de segurança;
- vedação de cadastro de menores de 18 anos.

### Retenção e exclusão

A política inicial adotará os seguintes limites, sujeitos à revisão jurídica e contábil:

- conta e perfil: enquanto ativos;
- dados de perfil e arquivos sem obrigação de conservação: exclusão ou anonimização após encerramento e conclusão das dependências técnicas;
- registros de acesso da aplicação: seis meses quando a obrigação do Marco Civil for aplicável;
- registros financeiros, fiscais e de assinatura: cinco anos ou prazo superior exigido por obrigação ou processo pendente;
- serviços, chats, disputas, avaliações e trilhas de moderação: até cinco anos após encerramento, para prevenção a fraude e exercício regular de direitos, com redução/anonimização sempre que possível;
- solicitações de privacidade e prova de atendimento: cinco anos;
- evidências de suporte: remoção ao fim do prazo do caso, salvo preservação necessária para processo ou obrigação legal;
- dados mantidos por obrigação legal ou defesa ficam bloqueados para outras finalidades.

A exclusão de conta será uma operação orquestrada, não um simples `DELETE`: cancelar recorrência, remover arquivos dispensáveis do S3, revogar sessões e push, anonimizar registros que precisem permanecer e gerar protocolo. O usuário verá o que foi apagado, anonimizado ou preservado e por qual motivo.

### Aceite versionado

Será criada uma tabela de aceites com:

- usuário;
- tipo do documento;
- versão;
- hash do conteúdo;
- contexto (`REGISTRATION`, `LOGIN_RECONSENT` ou `CHECKOUT`);
- data/hora;
- versão da aplicação ou metadado técnico mínimo necessário à prova.

Não será armazenado IP bruto apenas por conveniência. Se uma revisão jurídica exigir IP para prova, a decisão deverá incluir finalidade, retenção e proteção específicas.

No cadastro, o usuário marcará separadamente:

- confirmação de idade mínima;
- aceite dos Termos;
- ciência da Política de Privacidade.

Não haverá caixa pré-marcada. O cadastro enviará as versões atuais e o backend recusará versões antigas. Usuários existentes serão direcionados a uma tela de novo aceite somente quando houver mudança material. Cada nova versão será publicada com `requiresReaccept=true` ou `false`: alteração de obrigações, finalidades, compartilhamentos, cobrança, moderação ou direitos será material; correções de forma sem mudança de sentido poderão ser publicadas sem bloqueio. A decisão ficará registrada junto da versão e do hash, e não será inferida automaticamente pelo sistema. Antes do checkout, o profissional aceitará também a Política de Assinatura vigente.

### Assinatura, cancelamento e arrependimento

O estado da assinatura passará a distinguir:

- ativa e renovável;
- cancelada ao fim do período, com acesso ainda válido;
- encerrada imediatamente por arrependimento/estorno;
- expirada, pausada e pendente.

Cancelamento comum:

- cancela a recorrência futura no Mercado Pago;
- mantém `activeUntil` e os benefícios até essa data;
- informa data final antes da confirmação;
- registra evento e envia confirmação.

Arrependimento:

- opção visível durante sete dias da contratação inicial, quando aplicável;
- confirmação do valor a devolver;
- cancelamento da recorrência e pedido de estorno pelo identificador do pagamento;
- encerramento do acesso após confirmação do pedido;
- protocolo e estado rastreável (`REQUESTED`, `REFUNDED`, `FAILED_MANUAL_REVIEW`);
- falha de integração abre pendência administrativa, sem esconder o pedido do usuário.

O backend guardará apenas identificadores e metadados necessários da transação; dados de cartão continuarão somente no Mercado Pago.

### Canal público de privacidade

A rota pública permitirá solicitar acesso, correção, exclusão, oposição/revogação e informações de compartilhamento. O solicitante fornecerá e-mail, tipo de solicitação e descrição. O sistema criará protocolo com rate limiting e verificação de titularidade antes de revelar ou alterar dados.

Solicitações autenticadas poderão ser abertas já vinculadas à conta. Solicitações não autenticadas entrarão com estado `PENDING_VERIFICATION` e receberão, pelo serviço de e-mail transacional já usado pelo sistema, um link único e temporário para confirmar o endereço e acessar um portal seguro do protocolo. Nenhum dado da conta será revelado antes da verificação. Se o envio falhar, a solicitação continuará registrada para triagem, sem ser marcada como verificada.

A operação ficará em uma aba específica do painel administrativo existente, acessível somente aos administradores configurados em `APP_ADMIN_EMAILS`; Arthur será o operador inicial. O administrador poderá solicitar comprovação adicional, responder pelo protocolo, registrar fundamento, concluir ou negar de forma motivada. O solicitante acompanhará e responderá pelo link seguro, sem precisar de conta. Quando o e-mail público for fornecido, ele será exibido como alternativa, sem substituir o protocolo interno.

### Moderação e disputas

O suporte existente será mantido e ampliado em etapa própria para:

- convidar a parte reportada a responder quando isso não aumentar risco à vítima;
- permitir anexos de ambas as partes;
- registrar fundamentos da decisão;
- separar decisão do caso de eventual sanção na conta;
- registrar advertência, suspensão temporária ou suspensão definitiva;
- permitir contestação administrativa uma vez;
- manter notas internas invisíveis e evitar revelar dados do denunciante quando necessário;
- preservar caminho emergencial para fraude, ameaça ou segurança.

Os Termos deixarão claro que o procedimento é administrativo e não elimina direitos legais externos.

## Fluxos de interface

### Novo cadastro

1. Usuário informa seus dados.
2. Antes de finalizar, visualiza links e caixas separadas para idade, Termos e Privacidade.
3. Front envia versões atuais.
4. Backend valida as versões, cria a conta e os registros de aceite na mesma transação.
5. Se a configuração legal estiver indisponível, o cadastro falha com mensagem segura em vez de registrar aceite sem documento identificável.

### Usuário existente

1. Após autenticação, backend informa documentos materiais pendentes.
2. Front abre uma tela bloqueante de revisão, sem impedir logout ou acesso ao canal de privacidade.
3. Aceite é registrado e a navegação normal é liberada.

### Checkout publicado em modo de teste

1. Página mostra valor, recorrência, política e selo “Ambiente de teste — nenhuma cobrança real”.
2. Profissional aceita a Política de Assinatura vigente.
3. Backend confirma `paymentsMode=TEST` e cria checkout somente com credenciais de teste.
4. Quando `LIVE` for solicitado, o backend valida configuração legal completa antes de iniciar.

## Segurança, privacidade e auditoria

- Todos os endpoints de aceite, cancelamento, arrependimento e solicitação LGPD terão validação, CSRF e rate limiting adequado.
- Documentos são identificados por versão e hash imutável.
- Textos recebidos passam por sanitização e limites de tamanho.
- Solicitações públicas nunca retornam se um e-mail possui conta, evitando enumeração.
- Logs não armazenam senhas, tokens, conteúdo integral de documentos ou dados de cartão.
- Alterações administrativas relevantes geram trilha de auditoria.
- Evidências privadas não devem depender de URLs públicas permanentes; o desenho futuro usará acesso autorizado ou URLs temporárias.

## Migração e compatibilidade

- Usuários atuais não receberão aceite retroativo falso; terão um fluxo de novo aceite.
- O cadastro permanece compatível apenas após o front e backend novos serem publicados em sequência coordenada.
- Assinaturas existentes serão migradas preservando `activeUntil` e identificadores do Mercado Pago.
- A configuração inicial será `INDIVIDUAL`, `displayName=Arthur Faria Estrela`, `profileComplete=false` e `paymentsMode=TEST`.
- Nenhum CPF, CNPJ, endereço ou e-mail será inventado ou incluído no repositório.

## Testes e critérios de aceite

- Rotas legais são públicas, responsivas e acessíveis.
- Footer aponta para rotas reais.
- Cadastro sem idade/Termos/Privacidade é recusado no front e backend.
- Versão desatualizada é recusada sem criar conta.
- Usuário existente com versão antiga recebe novo aceite.
- Checkout de teste funciona no domínio publicado e deixa inequívoco que não há cobrança real.
- Modo `LIVE` não inicia com identidade legal incompleta.
- Cancelamento preserva acesso até `activeUntil` e impede renovação.
- Arrependimento válido registra e acompanha estorno; falhas não perdem o pedido.
- Pedido público de privacidade gera protocolo sem permitir enumeração de contas.
- Exclusão remove arquivos dispensáveis e anonimiza/preserva registros conforme a matriz de retenção.
- Usuários menores de 18 anos não conseguem concluir cadastro.
- Documentos e fluxos não prometem verificação de antecedentes atualmente inexistente.

## Pendências do proprietário

Antes de `paymentsMode=LIVE`, preencher e validar:

- razão social;
- CNPJ;
- endereço comercial;
- e-mail público funcional;
- enquadramento fiscal e emissão de nota com contador;
- revisão final das minutas por advogado;
- credenciais de produção do Mercado Pago.

## Referências normativas consideradas

- Lei nº 13.709/2018 — LGPD;
- Lei nº 12.965/2014 — Marco Civil da Internet;
- Lei nº 8.078/1990 — Código de Defesa do Consumidor;
- Decreto nº 7.962/2013 — comércio eletrônico;
- Resoluções CD/ANPD nº 2/2022 e nº 15/2024.
