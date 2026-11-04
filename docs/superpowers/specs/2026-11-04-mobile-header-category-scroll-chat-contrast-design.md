# Ajustes mobile de navegação e contraste

## Objetivo

Corrigir três problemas de usabilidade no mobile: alinhamento vertical do header, falta de indicação de rolagem horizontal das categorias e contraste insuficiente nos balões de mensagem.

## Header mobile

- Manter suporte à área segura de aparelhos com notch.
- Somar a área segura ao espaçamento visual normal do header, em vez de substituir o `padding-top`.
- Preservar alvos de toque de pelo menos 44 px para notificações e menu.
- Garantir que logo, ações e ícones permaneçam centralizados verticalmente em telas comuns e em aparelhos com safe area.

## Categorias de profissionais

- Manter a lista horizontal deslizável no mobile e a grade atual no desktop.
- Exibir abaixo dos chips uma barra de progresso própria, sempre visível quando houver conteúdo fora da área exibida.
- Dimensionar o indicador conforme a proporção visível da lista e atualizar sua posição durante a rolagem.
- Ocultar a barra quando todas as categorias couberem na tela.
- Recalcular o indicador quando a tela mudar de tamanho.

## Contraste dos chats

- Usar um verde-escuro estável com texto claro nos balões enviados pelo usuário, independentemente do tema.
- Aplicar o mesmo tratamento no chat de suporte e no chat comum.
- Preservar diferenciação visual dos balões recebidos e das mensagens internas da administração.
- Garantir contraste também nos horários e metadados exibidos dentro do balão.

## Verificação

- Adicionar testes para o cálculo e a visibilidade da barra de progresso.
- Adicionar testes que protejam o espaçamento seguro e o alinhamento do header.
- Adicionar testes para as classes de contraste usadas pelos dois chats.
- Executar testes, verificação de tipos e build de produção.

## Fora do escopo

- Alterar o fluxo de cadastro ou os dados dos profissionais existentes.
- Remover a carga de demonstração do banco de produção.
- Redesenhar a navegação desktop.
