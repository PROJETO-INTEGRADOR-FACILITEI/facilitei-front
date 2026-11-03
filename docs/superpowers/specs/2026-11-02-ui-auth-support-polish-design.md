# Ajustes de autenticação, contraste e suporte

## Intenção

Melhorar três pontos de usabilidade do front sem alterar fluxos de negócio: permitir visualizar a senha durante login e cadastro, garantir leitura clara do card de contexto da home em ambos os temas e reposicionar o suporte como utilitário secundário. Completar também a configuração de e-mail da API para que mensagens automáticas usem `contato@facilitei.online` como remetente visível.

## Decisões

- Criar um campo de senha reutilizável, baseado no `Input` existente, com botão de mostrar/ocultar, ícone sem emoji, rótulo acessível e preservação de `autocomplete`, limites e descrições atuais.
- Usar esse campo no login e nos cadastros de cliente e profissional. Redefinição de senha fica fora deste escopo porque o pedido foi login e cadastro.
- Tornar o card “Escolha com mais contexto” visualmente independente do tema, com fundo claro opaco e textos verde-escuros de contraste AA ou superior.
- Remover “Suporte” da navegação principal autenticada e da barra inferior mobile.
- Exibir “Ajuda e suporte” como ação utilitária próxima às notificações no desktop e como ação separada no menu mobile. A rota e os chamados existentes permanecem inalterados.
- A barra inferior mobile passa a ter quatro destinos principais, com distribuição uniforme.
- Manter `MAIL_USERNAME` como credencial SMTP e adicionar `MAIL_FROM`, com fallback seguro para o usuário SMTP, aplicando o remetente a todos os e-mails automáticos.

## Abordagens consideradas

1. **Utilitário do cabeçalho e menu mobile — escolhida.** Mantém suporte acessível sem competir com tarefas frequentes.
2. **Dentro de Configurações.** Mais simples, porém esconde o acompanhamento de chamados.
3. **Menu suspenso do perfil.** Agrupa bem ações de conta, mas adiciona uma interação nova e desnecessária neste momento.

## Limites

- Nenhuma mudança nos contratos HTTP, nas rotas ou nos dados de suporte.
- Nenhum redesenho geral do cabeçalho ou dos formulários.
- Alterações mobile-first, com foco visível, área de toque adequada e testes dos comportamentos novos.
