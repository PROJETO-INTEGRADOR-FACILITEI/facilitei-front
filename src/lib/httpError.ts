import axios from "axios";

/** Erro de um campo, como a API devolve em `errors`. */
export interface ApiFieldError {
  field?: string | null;
  label?: string | null;
  message: string;
}

interface ApiErrorBody {
  message?: unknown;
  errors?: unknown;
}

const isFieldError = (value: unknown): value is ApiFieldError =>
  !!value && typeof value === "object" && typeof (value as ApiFieldError).message === "string";

/** Lista de campos com erro que a API mandou (vazia se não houver). */
export function getApiFieldErrors(error: unknown): ApiFieldError[] {
  if (!axios.isAxiosError(error)) return [];
  const data = error.response?.data as ApiErrorBody | undefined;
  if (!data || typeof data !== "object" || !Array.isArray(data.errors)) return [];
  return data.errors.filter(isFieldError);
}

/**
 * Erros por campo: { "email": "Informe um e-mail válido.", "endereco.cep": "..." }.
 * Use para pintar o campo certo de vermelho no formulário.
 */
export function getFieldErrors(error: unknown): Record<string, string> {
  const result: Record<string, string> = {};
  for (const fieldError of getApiFieldErrors(error)) {
    if (fieldError.field && !result[fieldError.field]) result[fieldError.field] = fieldError.message;
  }
  return result;
}

function statusMessage(status: number): string | null {
  if (status === 401) return "Sua sessão expirou. Entre novamente para continuar.";
  if (status === 403) return "Você não tem permissão para fazer isso.";
  if (status === 404) return "Não encontramos o que você procurou.";
  if (status === 413) return "Arquivo muito grande. Envie um arquivo de até 10 MB.";
  if (status === 429) return "Muitas tentativas seguidas. Aguarde um pouco e tente de novo.";
  if (status >= 500) return "O servidor está com problemas agora. Tente novamente em instantes.";
  return null;
}

/**
 * Mensagem pronta para mostrar ao usuário. Quando a API aponta vários campos,
 * lista todos (um por linha) para a pessoa saber exatamente o que corrigir.
 */
export function getErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError(error)) return fallback;

  if (!error.response) {
    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
      return "O servidor demorou para responder. Verifique sua internet e tente de novo.";
    }
    return "Sem conexão com o servidor. Verifique sua internet e tente de novo.";
  }

  const fieldErrors = getApiFieldErrors(error);
  if (fieldErrors.length > 1) {
    return ["Corrija os campos abaixo:", ...fieldErrors.map((e) => `• ${e.message}`)].join("\n");
  }
  if (fieldErrors.length === 1) return fieldErrors[0].message;

  const data = error.response.data as ApiErrorBody | undefined;
  if (data && typeof data === "object" && typeof data.message === "string" && data.message.trim()) {
    return data.message;
  }

  return statusMessage(error.response.status) ?? fallback;
}
