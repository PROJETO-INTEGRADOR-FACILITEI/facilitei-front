/** Punição recebida da API (código ACCOUNT_SUSPENDED). */
export interface AccountSuspension {
  message: string;
  reason?: string | null;
  until?: string | null;
  permanent?: boolean;
  deleted?: boolean;
}

const STORAGE_KEY = "facilitei-account-suspension";

export function isAccountSuspendedBody(body: unknown): body is AccountSuspension & { code: string } {
  return (
    !!body &&
    typeof body === "object" &&
    (body as { code?: unknown }).code === "ACCOUNT_SUSPENDED"
  );
}

export function saveSuspension(info: AccountSuspension) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(info));
  } catch {
    // armazenamento indisponível: a página mostra uma mensagem genérica
  }
}

export function readSuspension(): AccountSuspension | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AccountSuspension) : null;
  } catch {
    return null;
  }
}

export function clearSuspension() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // storage bloqueado: não tem o que limpar
  }
}
