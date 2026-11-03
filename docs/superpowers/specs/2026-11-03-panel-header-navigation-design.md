# Navegação do header do painel — Design

## Intenção

Reduzir a redundância visual no header desktop do painel: o cartão com avatar e nome já funciona como acesso ao perfil, então os links textuais “Meu perfil” e “Configurações” não precisam ocupar a navegação principal.

## Abordagens

- Manter todos os links: rejeitada por preservar a redundância apontada.
- Colocar a engrenagem dentro do cartão do usuário: rejeitada porque mistura dois destinos no mesmo controle visual.
- Remover os dois links textuais e usar uma engrenagem independente entre usuário e saída: escolhida por ser direta, compacta e manter destinos claramente separados.

## Comportamento aprovado

- No desktop do painel, remover “Meu perfil” e “Configurações” da lista de navegação.
- Manter avatar e primeiro nome como link para `/painel/perfil`.
- Adicionar um botão circular com `CogIcon`, acessível por `aria-label` e `title`, apontando para `/painel/configuracoes`, entre o usuário e “Sair”.
- Preservar os atalhos de perfil e ajustes da navegação mobile.
- Não alterar a navegação pública nem o fluxo de logout.

