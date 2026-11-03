# Robustez mobile do header e páginas públicas — Design

## Intenção

Impedir que conteúdos decorativos ou seções mais largas que o viewport empurrem as ações do header para fora da tela, mantendo notificações e menu hambúrguer sempre clicáveis. Aproveitar a correção para restaurar perfil e configurações no menu mobile da área administrativa e revisar os principais pontos de quebra entre 320 e 430 pixels.

## Objetivos

- Manter logo, notificações e menu dentro do viewport em todas as páginas.
- Conter elementos decorativos sem remover a identidade visual atual.
- Garantir alvos de toque de pelo menos 44 pixels nas ações principais.
- Preservar “Meu perfil” e “Configurações” no menu mobile inclusive dentro de `/admin`.
- Cobrir o comportamento com testes automatizados e uma verificação responsiva das rotas principais.

## Não objetivos

- Redesenhar o header ou alterar a identidade visual.
- Modificar navegação desktop.
- Reestruturar o conteúdo das páginas públicas.

## Abordagens consideradas

- Corrigir somente os elementos decorativos da página “Como funciona”: simples, mas deixaria o header vulnerável a qualquer outro conteúdo largo.
- Exibir apenas o símbolo da marca em todo mobile: robusto, porém sacrificaria a presença da marca mesmo onde há espaço.
- Endurecer o layout do header e conter os elementos que geram overflow: escolhida por corrigir a causa estrutural sem descaracterizar a interface.

## Comportamento aprovado

- O header terá largura limitada ao viewport, grupos flexíveis com encolhimento explícito e ações à direita preservadas.
- O nome da marca continuará aparecendo quando houver espaço; em telas estreitas, somente o símbolo será mostrado.
- Elementos decorativos absolutos serão contidos pela própria seção e ignorarão eventos de ponteiro.
- O menu de `/admin` no mobile oferecerá visão geral, painel, perfil e configurações.
- A revisão considerará 320, 360, 375, 390 e 430 pixels, priorizando header, navegação, cards, grids, modais e controles fixos.
