import { api, ensureCsrfToken } from "./api";
import type { AccountStatus, StatusServico, TipoServico } from "../types/api";

export interface AdminUser {
  id: number;
  nome: string;
  email: string;
  telefone?: string | null;
  role: "cliente" | "trabalhador" | "usuario";
  avatarUrl?: string | null;
  accountStatus: AccountStatus;
  blocked: boolean;
  suspendedAt?: string | null;
  suspendedUntil?: string | null;
  suspensionReason?: string | null;
  admin: boolean;
  totalServicos: number;
}

export interface AdminUserPage {
  content: AdminUser[];
  totalElements: number;
  totalPages: number;
  page: number;
  size: number;
}

export interface AdminService {
  id: number;
  titulo: string;
  descricao: string;
  tipoServico: TipoServico;
  statusServico: StatusServico;
  clienteId: number;
  clienteNome: string;
  trabalhadorId: number;
  trabalhadorNome: string;
  motivoCancelamento?: string | null;
}

export interface AdminOverview {
  usuarios: number;
  clientes: number;
  trabalhadores: number;
  suspensos: number;
  excluidos: number;
  servicosAbertos: number;
  servicosConcluidos: number;
  servicosCancelados: number;
  solicitacoesPendentes: number;
}

export const adminApi = {
  overview: () => api.get<AdminOverview>("/admin/overview").then(({ data }) => data),
  users: (params: { search?: string; status?: string; role?: string; page?: number; size?: number }) =>
    api.get<AdminUserPage>("/admin/users", { params }).then(({ data }) => data),
  suspend: async (id: number, durationDays: number | null, reason: string) => {
    await ensureCsrfToken();
    return api.post<AdminUser>(`/admin/users/${id}/suspend`, { durationDays, reason }).then(({ data }) => data);
  },
  reactivate: async (id: number, reason: string) => {
    await ensureCsrfToken();
    return api.post<AdminUser>(`/admin/users/${id}/reactivate`, { reason }).then(({ data }) => data);
  },
  remove: async (id: number, reason: string) => {
    await ensureCsrfToken();
    return api.post<AdminUser>(`/admin/users/${id}/delete`, { reason }).then(({ data }) => data);
  },
  services: (params: { status?: string; userId?: number }) =>
    api.get<AdminService[]>("/admin/servicos", { params }).then(({ data }) => data),
  cancelService: async (id: number, reason: string) => {
    await ensureCsrfToken();
    return api.post<AdminService>(`/admin/servicos/${id}/cancel`, { reason }).then(({ data }) => data);
  },
};

export const formatDateTime = (iso?: string | null) =>
  iso
    ? new Date(iso).toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";

export function describeUserStatus(user: AdminUser): { label: string; tone: string } {
  if (user.accountStatus === "DELETED") {
    return { label: "Excluída", tone: "border-white/20 bg-white/5 text-dark-subtle" };
  }
  if (user.accountStatus === "SUSPENDED" && user.blocked) {
    return {
      label: user.suspendedUntil ? `Suspensa até ${formatDateTime(user.suspendedUntil)}` : "Suspensa (indeterminado)",
      tone: "border-status-danger/40 bg-status-danger/10 text-status-danger",
    };
  }
  return { label: "Ativa", tone: "border-accent/40 bg-accent/10 text-accent" };
}
