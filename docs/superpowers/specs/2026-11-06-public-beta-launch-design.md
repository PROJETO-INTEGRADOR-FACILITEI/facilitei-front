# Lançamento do beta público gratuito

## Intenção

Abrir o Facilitei ainda hoje para clientes e profissionais reais, sem cobrança de mensalidade nesta fase e sem exibir os profissionais de demonstração. O Mercado Pago continuará preservado para ativação futura.

## Situação confirmada

- A produção exibe 16 profissionais.
- Os IDs 8 a 22 usam o domínio `@facilitei.demo` e são dados de demonstração.
- O profissional ID 24, Alex Sanches, também será removido do conjunto ativo.
- O lançamento começará sem nenhuma conta, serviço ou interação anterior.
- O backend já desativa filtros, bloqueios e checkout quando `MERCADOPAGO_MONTHLY_AMOUNT_CENTS` é zero.
- O cadastro profissional ainda redireciona para a tela de assinatura e parte da comunicação ainda apresenta mensalidade.
- A produção está em `paymentsMode=TEST`.
- O backend aceita `MAIL_FROM`, mas a variável não está configurada no Railway.
- A `main` local do frontend possui três commits mobile ainda não publicados.

## Abordagens consideradas

### 1. Somente configuração

Zerar o valor mensal e esconder os dados de demonstração. É mais rápido, porém o cadastro continuaria levando o profissional para uma tela de assinatura e a comunicação ficaria contraditória.

### 2. Beta gratuito reversível — escolhida

Desabilitar cobrança por configuração, ajustar o fluxo e a comunicação para beta gratuito, zerar os dados operacionais uma única vez e preservar toda a integração do Mercado Pago. É rápida para o lançamento e reversível por backup.

### 3. Remover o sistema de pagamentos

Excluir rotas, telas e tabelas de assinatura. Foi descartada porque cria retrabalho e risco quando a cobrança for ativada.

## Backend e dados

- Criar um backup restaurável e sob demanda do volume MySQL no Railway imediatamente antes da limpeza.
- Executar um reset administrativo único, fora das migrações Flyway, removendo os dados de todas as tabelas de negócio e preservando `flyway_schema_history`, schema e infraestrutura.
- O reset inclui usuários, clientes, profissionais, endereços, habilidades, portfólios, avaliações, solicitações, serviços, chats, notificações, suporte, aceites legais, redefinições de senha, assinaturas e eventos de pagamento.
- A conta administrativa atual também será removida. O primeiro cadastro feito com um endereço presente em `APP_ADMIN_EMAILS` recuperará o acesso administrativo.
- Não apagar objetos do S3 durante o lançamento. Eles ficarão órfãos e inacessíveis após o reset; a limpeza física será feita posteriormente com inventário próprio, evitando apagar mídia nova ou compartilhada por engano.
- Não adicionar uma migração destrutiva ao repositório, pois ela apagaria dados em qualquer novo ambiente que executasse o histórico.
- Manter a regra atual em que cobrança só é obrigatória quando o checkout está habilitado.

## Frontend

- Após o cadastro profissional, levar diretamente para `/painel`.
- Quando `cobrancaHabilitada=false`, apresentar a tela de plano como `Beta gratuito`, informar que perfil, solicitações e chat estão liberados e não oferecer checkout.
- Não exibir o aviso `Ambiente de teste` quando a cobrança estiver desabilitada.
- Atualizar a comunicação da Home para explicar que o uso profissional está gratuito durante o beta.
- Preservar a tela e o fluxo atuais do Mercado Pago para o futuro.

## Configuração de produção

- Definir `MERCADOPAGO_MONTHLY_AMOUNT_CENTS=0` no serviço da API, garantindo que nenhum checkout, filtro ou bloqueio de assinatura seja ativado.
- Definir `MAIL_FROM=contato@facilitei.online` no serviço da API.
- Manter `LEGAL_PAYMENTS_MODE=TEST` enquanto não houver cobrança real.
- Após a migração estar aplicada e verificada, remover o serviço temporário `seed-demo-temp` para impedir reexecução acidental.

## Ordem do lançamento

1. Implementar e testar os ajustes do frontend.
2. Criar e confirmar o backup restaurável do MySQL.
3. Colocar os serviços em uma janela curta de manutenção para impedir gravações durante o reset.
4. Executar o reset administrativo único e confirmar que não há usuários nem profissionais.
5. Aplicar as variáveis de beta gratuito e remetente.
6. Publicar o frontend com os ajustes mobile já concluídos e a nova comunicação.
7. Cadastrar novamente a conta administrativa definida em `APP_ADMIN_EMAILS`.
8. Executar smoke tests em produção: cadastro de cliente, cadastro de profissional, busca, solicitação, aceite, chat, suporte e recuperação de senha.
9. Remover `seed-demo-temp` somente depois das verificações.

## Rollback

- Restaurar o backup MySQL criado imediatamente antes do reset.
- Reverter os textos e o redirecionamento do frontend se necessário.
- O reset apaga as assinaturas e eventos financeiros do banco operacional; a recuperação desses dados depende do backup validado antes da operação.
- O Mercado Pago continuará no código e poderá ser reativado posteriormente com configuração legal completa, credencial LIVE e valor mensal positivo.

## Fora do escopo de hoje

- Cobrança real ou ativação do Mercado Pago LIVE.
- Exclusão dos objetos órfãos no S3, que ficará para uma limpeza posterior e separada.
- Campanhas de marketing, analytics ou automação comercial.
- Mudança no pagamento negociado diretamente entre cliente e profissional.
