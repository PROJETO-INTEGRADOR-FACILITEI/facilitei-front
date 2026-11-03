# Jornada de profissionais dentro do painel — Design

## Intenção

Manter o cliente no contexto visual e de navegação do painel enquanto pesquisa profissionais, visualiza perfis e inicia uma contratação. Hoje o link do painel aponta para a rota pública `/profissionais`, fazendo o header, o menu mobile e o footer mudarem abruptamente.

## Abordagens

- Manter a rota pública como destino: rejeitada porque preserva a quebra de contexto.
- Criar somente uma rota de busca dentro do painel: rejeitada porque o perfil ainda faria o cliente sair do painel.
- Criar busca e perfil dentro do painel reutilizando as páginas existentes: escolhida por manter continuidade sem duplicar componentes.
- Usar drawer ou modal sobre o dashboard: rejeitada pelo custo de navegação, acessibilidade e espaço no celular.

## Comportamento aprovado

- Clientes autenticados acessam a busca por `/painel/profissionais`.
- Perfis abertos a partir do painel usam `/painel/profissionais/:id`.
- Header, menu mobile e espaçamento do painel permanecem durante toda a jornada.
- `/profissionais` e `/trabalhador/:id` continuam públicas para visitantes e links externos.
- A busca e o perfil reutilizam `SolicitarServicoPage` e `TrabalhadorProfilePage`; não haverá cópia das telas.
- “Encontrar profissionais”, “Buscar” e “Novo pedido” dentro do painel usam a rota interna.
- Cards renderizados dentro do painel abrem o perfil interno; cards públicos continuam usando o perfil público.

## Fora do escopo

- Alterar filtros, ordenação ou API de profissionais.
- Persistir filtros na URL.
- Redesenhar a tela de busca ou o perfil.

