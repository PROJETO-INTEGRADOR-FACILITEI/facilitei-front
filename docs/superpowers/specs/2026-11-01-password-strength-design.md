# Indicador de força de senha

## Intenção

Manter o cadastro simples, com senha mínima de 12 caracteres, mas ajudar clientes e profissionais a escolherem uma senha realmente difícil de adivinhar. O feedback deve acontecer enquanto a pessoa digita e ser igual nos fluxos de cadastro e redefinição de senha.

## Objetivos

- Manter o limite atual de 12 a 72 caracteres.
- Exibir um indicador acessível com os estados `Fraca`, `Razoável` e `Forte` e uma orientação curta e acionável.
- Aceitar frases-senha e não obrigar combinações artificiais de maiúsculas, números ou símbolos.
- Recusar no backend senhas muito comuns, previsíveis ou relacionadas ao produto, com uma mensagem clara.
- Aplicar a mesma política ao cadastro de cliente, cadastro de profissional e redefinição de senha.

## Fora do escopo

- Não consultar serviços externos de senhas vazadas nesta etapa.
- Não adicionar autenticação em dois fatores.
- Não obrigar troca periódica de senha.
- Não impedir uma senha apenas porque ela não contém um tipo específico de caractere.

## Restrições e comportamento

- O mínimo de 12 caracteres continua sendo obrigatório e deve ser validado no frontend e no backend.
- O indicador de força é calculado localmente no navegador e não envia a senha a terceiros.
- A senha nunca deve aparecer em logs, telemetria ou mensagens de erro.
- O backend é a fonte final da regra e deve bloquear senhas comuns mesmo se a validação do navegador for contornada.
- O indicador deve funcionar por texto, cor e semântica acessível; cor sozinha não pode comunicar o resultado.
- Colar e preencher a senha por gerenciador continuam permitidos.

## Abordagens consideradas

1. **Escolhida — medidor local, mínimo de 12 e bloqueio de senhas comuns.** Oferece orientação útil sem transformar a senha em um checklist previsível. O backend mantém a regra de segurança real e o frontend oferece feedback imediato.
2. **Regras obrigatórias de composição.** Exigir maiúscula, minúscula, número e símbolo seria simples de explicar, mas pioraria a experiência e incentivaria padrões previsíveis; foi descartada.
3. **Medidor mais consulta a uma base externa de senhas vazadas.** Aumentaria a cobertura, mas criaria dependência de rede, disponibilidade e privacidade; fica como evolução futura.

## Solução proposta

O frontend terá um componente reutilizável abaixo do campo de senha. Ele avaliará comprimento, repetições, sequências, palavras comuns e dados previsíveis, exibindo uma barra de três níveis e uma sugestão curta. Antes de 12 caracteres, a mensagem principal será `Use pelo menos 12 caracteres`. A partir daí, o resultado poderá ser `Fraca`, `Razoável` ou `Forte`.

Uma senha que cumpra o tamanho, mas seja reconhecidamente comum ou previsível, continuará bloqueada. Senhas razoáveis e fortes poderão avançar; o medidor não exigirá símbolos, números ou letras maiúsculas. O backend validará o tamanho e uma lista local de senhas comuns e termos específicos, como variações óbvias de `facilitei`, devolvendo um erro de campo compreensível.

O componente será usado nos dois cadastros e na redefinição de senha. Os testes cobrirão os limites de 12 e 72 caracteres, frases-senha válidas, senhas comuns, feedback visual/acessível e a correspondência entre a aceitação do frontend e a resposta do backend.

## Decisões deixadas para a implementação

- Escolher uma biblioteca local e madura de estimativa de força, preferencialmente `zxcvbn-ts`, ou uma alternativa equivalente que não envie dados pela rede.
- Adaptar os textos e cores aos componentes e tokens visuais já existentes no Facilitei.
- Manter a lista de bloqueio pequena e focada em escolhas muito prováveis, evitando rejeições excessivas.
