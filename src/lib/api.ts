import axios, { AxiosHeaders, type InternalAxiosRequestConfig } from 'axios';
import { isAccountSuspendedBody, saveSuspension } from './accountSuspension';
import { useAuthStore } from '../store/useAuthStore';

// Tudo vai para /api na mesma origem. Em produção (Railway) o nginx do front repassa
// para a API; em dev quem faz isso é o proxy do Vite. Assim não tem CORS nem cookie de terceiro.
export const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

let csrfRequest: Promise<void> | null = null;
// O token CSRF fica só em memória: vem no corpo de /auth/csrf e vai no cabeçalho
// de toda requisição, sem depender de ler o cookie XSRF-TOKEN.
let csrfToken: string | null = null;
let csrfHeaderName = 'X-XSRF-TOKEN';
let csrfRefreshRequest: Promise<void> | null = null;

interface CsrfRetryConfig extends InternalAxiosRequestConfig {
  _csrfRetried?: boolean;
}

interface ApiErrorBody {
  code?: string;
}

const csrfProtectedMethods = new Set(['post', 'put', 'patch', 'delete']);

export const getCsrfToken = (): string | null => csrfToken;
export const getCsrfHeaderName = (): string => csrfHeaderName;

export const isOptionalAuthEndpointUnavailable = (error: unknown): boolean => {
  if (!axios.isAxiosError(error)) return false;
  return [404, 405, 500].includes(error.response?.status || 0);
};

export const ensureCsrfToken = (): Promise<void> => {
  if (!csrfRequest) {
    const request = api
      .get<{ headerName: string; token: string }>('/auth/csrf')
      .then((response) => {
        csrfToken = response.data.token;
        csrfHeaderName = response.data.headerName || csrfHeaderName;
        api.defaults.headers.common[csrfHeaderName] = csrfToken;
      })
      .catch((error) => {
        csrfRequest = null;
        throw error;
      });
    csrfRequest = request;
  }
  return csrfRequest;
};

export const refreshCsrfToken = (): Promise<void> => {
  if (!csrfRefreshRequest) {
    csrfRefreshRequest = (async () => {
      csrfRequest = null;
      csrfToken = null;
      delete api.defaults.headers.common[csrfHeaderName];
      await ensureCsrfToken();
    })().finally(() => {
      csrfRefreshRequest = null;
    });
  }

  return csrfRefreshRequest;
};

// Trata erros de todas as requisições: conta suspensa, CSRF vencido e log.
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config as CsrfRetryConfig | undefined;
    const responseBody = error.response?.data as ApiErrorBody | undefined;
    const method = config?.method?.toLowerCase();
    const isRecoverableCsrfFailure =
      axios.isAxiosError(error)
      && error.response?.status === 403
      && responseBody?.code === 'CSRF_INVALID'
      && method !== undefined
      && csrfProtectedMethods.has(method)
      && config !== undefined
      && !config._csrfRetried;

    // Conta suspensa pela administração: desloga e manda para a página que mostra motivo e prazo.
    if (error.response?.status === 403 && isAccountSuspendedBody(error.response.data)) {
      saveSuspension(error.response.data);
      useAuthStore.getState().logout();
      if (typeof window !== 'undefined' && window.location.pathname !== '/conta-suspensa') {
        window.location.assign('/conta-suspensa');
      }
      return Promise.reject(error);
    }

    // Token CSRF inválido (ex.: sessão renovada): busca um novo e repete a requisição uma vez só.
    if (isRecoverableCsrfFailure) {
      config._csrfRetried = true;
      await refreshCsrfToken();

      if (csrfToken) {
        config.headers = AxiosHeaders.from(config.headers);
        config.headers.set(csrfHeaderName, csrfToken);
      }

      return api.request(config);
    }

    console.error("Erro na requisição API:", error.response ? error.response.data : error.message);
    return Promise.reject(error);
  }
);

// Atalhos que já devolvem só o res.data.
export const get = <T>(url: string, params?: Record<string, unknown>) =>
  api.get<T>(url, { params }).then(res => res.data);

export const post = <T>(url: string, body: unknown) =>
  api.post<T>(url, body).then(res => res.data);

export const put = <T>(url: string, body: unknown) =>
  api.put<T>(url, body).then(res => res.data);

export const patch = <T>(url: string, body: unknown) =>
  api.patch<T>(url, body).then(res => res.data);

export const del = <T>(url: string) => 
  api.delete<T>(url).then(res => res.data);

export const uploadFile = async (file: File): Promise<string> => {
  const formData = new FormData();
  // O nome 'file' tem que bater com o @RequestParam("file") da API.
  formData.append('file', file); 

  const response = await api.post<{ url: string }>('/arquivos/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data.url;
};
