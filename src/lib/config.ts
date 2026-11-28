// URL base da API, sem barra no final. Vem de VITE_API_BASE_URL; sem ela usa a de produção.
export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ?? 'https://facilitei.velika.com.br'
).replace(/\/$/, '');

// Mesma URL trocando http por ws (e https por wss).
export const WS_BASE_URL = API_BASE_URL.replace(/^http/, 'ws');
