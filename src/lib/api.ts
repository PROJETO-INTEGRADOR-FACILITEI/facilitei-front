import axios, { AxiosHeaders, type InternalAxiosRequestConfig } from 'axios';
import { isAccountSuspendedBody, saveSuspension } from './accountSuspension';
import { useAuthStore } from '../store/useAuthStore';

// Sempre mesma origem: /api. Em producao o proxy do Vercel (vercel.json)
// encaminha /api para a API no Railway (https://facilitei.velika.com.br); em desenvolvimento o proxy do Vite
// (ou o Nginx no Docker) encaminha para a API local. Manter relativo evita
// cookies de terceiros e problemas de CORS.
// Cria a instância do Axios
export const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

let csrfRequest: Promise<void> | null = null;
// Cross-origin: o cookie XSRF-TOKEN pertence ao dominio da API e nao pode ser
// lido via document.cookie no dominio do front. Por isso guardamos o token
// retornado no corpo de /auth/csrf e o enviamos manualmente no cabecalho.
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

// Interceptador para tratamento de erros global (logs)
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

    // Conta punida pela administração: mostra motivo e prazo em vez de um erro genérico.
    if (error.response?.status === 403 && isAccountSuspendedBody(error.response.data)) {
      saveSuspension(error.response.data);
      useAuthStore.getState().logout();
      if (typeof window !== 'undefined' && window.location.pathname !== '/conta-suspensa') {
        window.location.assign('/conta-suspensa');
      }
      return Promise.reject(error);
    }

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

// Helpers para requisições mais limpas nos componentes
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
  // 'file' deve ser igual ao @RequestParam("file") do seu Java Controller
  formData.append('file', file); 

  const response = await api.post<{ url: string }>('/arquivos/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data.url;
};
