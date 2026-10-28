import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  AxiosError,
  AxiosHeaders,
  type AxiosAdapter,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';

const success = <T>(
  config: InternalAxiosRequestConfig,
  data: T,
  status = 200,
): AxiosResponse<T> => ({
  config,
  data,
  headers: {},
  status,
  statusText: status === 201 ? 'Created' : 'OK',
});

const failure = (
  config: InternalAxiosRequestConfig,
  status: number,
  data: unknown,
): AxiosError => {
  const response = success(config, data, status);
  return new AxiosError('Request failed', 'ERR_BAD_RESPONSE', config, undefined, response);
};

describe('CSRF retry', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renova o token e repete uma mutacao uma vez quando o CSRF expira', async () => {
    const { api, post } = await import('./api');
    let mutationAttempts = 0;
    let csrfRequests = 0;
    let retryHeader: string | undefined;

    const adapter: AxiosAdapter = vi.fn(async (config) => {
      if (config.url === '/auth/csrf') {
        csrfRequests += 1;
        return success(config, { headerName: 'X-XSRF-TOKEN', token: 'token-renovado' });
      }

      mutationAttempts += 1;
      if (mutationAttempts === 1) {
        throw failure(config, 403, { code: 'CSRF_INVALID' });
      }

      retryHeader = AxiosHeaders.from(config.headers).get('X-XSRF-TOKEN')?.toString();
      return success(config, { id: 123 }, 201);
    });
    api.defaults.adapter = adapter;

    await expect(post<{ id: number }>('/solicitacoes-servico', { servicoId: 9 }))
      .resolves.toEqual({ id: 123 });
    expect(mutationAttempts).toBe(2);
    expect(csrfRequests).toBe(1);
    expect(retryHeader).toBe('token-renovado');
  });

  it('nao repete um 403 de autorizacao', async () => {
    const { api, post } = await import('./api');
    let requests = 0;

    api.defaults.adapter = vi.fn(async (config) => {
      requests += 1;
      throw failure(config, 403, { message: 'Acesso negado.' });
    });

    await expect(post('/solicitacoes-servico', { servicoId: 9 }))
      .rejects.toMatchObject({ response: { status: 403 } });
    expect(requests).toBe(1);
  });

  it('limita a recuperacao a um unico retry', async () => {
    const { api, post } = await import('./api');
    let mutationAttempts = 0;
    let csrfRequests = 0;

    api.defaults.adapter = vi.fn(async (config) => {
      if (config.url === '/auth/csrf') {
        csrfRequests += 1;
        return success(config, { headerName: 'X-XSRF-TOKEN', token: 'token-renovado' });
      }

      mutationAttempts += 1;
      throw failure(config, 403, { code: 'CSRF_INVALID' });
    });

    await expect(post('/solicitacoes-servico', { servicoId: 9 }))
      .rejects.toMatchObject({ response: { status: 403 } });
    expect(mutationAttempts).toBe(2);
    expect(csrfRequests).toBe(1);
  });
});
