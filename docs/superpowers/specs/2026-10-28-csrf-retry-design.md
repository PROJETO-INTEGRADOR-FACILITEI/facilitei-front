# CSRF Retry Design

## Intent

Eliminar a falha no primeiro envio de uma solicitação quando o token CSRF fica desatualizado após a autenticação, sem esconder erros reais de autorização.

## Scope

- O backend deve identificar rejeições causadas por CSRF com o código estável `CSRF_INVALID`.
- O cliente HTTP deve renovar o token e repetir uma mutação exatamente uma vez somente quando receber esse código.
- Respostas `403` de autorização continuam sem retry.
- Nenhuma alteração de infraestrutura, Railway ou regra de negócio faz parte desta correção.

## Approach

Foi escolhida a correção centralizada na camada HTTP. A alternativa de renovar o token apenas na tela de solicitação deixaria os demais formulários vulneráveis; repetir todo `403` poderia duplicar ações ou mascarar falta de permissão. O backend diferencia CSRF de autorização e o interceptor Axios faz um único retry seguro.

## Verification

Testes de integração do backend verificam o código de erro e preservam o `403` comum. Testes do frontend reproduzem a primeira tentativa com `CSRF_INVALID`, validam a renovação e o sucesso no segundo envio, além de garantir que não há retry para um `403` comum.
