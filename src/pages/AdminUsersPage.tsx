import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Avatar } from "../components/ui/Avatar";
import { Modal } from "../components/ui/Modal";
import { getErrorMessage } from "../lib/httpError";
import { resolveSuspensionDays, suspensionDurations } from "../lib/adminSupport";
import {
  adminApi,
  describeUserStatus,
  formatDateTime,
  type AdminUser,
} from "../lib/adminManagement";

type Action = "suspend" | "reactivate" | "delete";

const actionCopy: Record<Action, { title: string; confirm: string; help: string }> = {
  suspend: {
    title: "Suspender conta",
    confirm: "Aplicar suspensão",
    help: "A pessoa não consegue entrar enquanto a punição valer e vê o motivo e o prazo na tela.",
  },
  reactivate: {
    title: "Reativar conta",
    confirm: "Reativar",
    help: "A conta volta a funcionar imediatamente e a pessoa é avisada.",
  },
  delete: {
    title: "Excluir conta",
    confirm: "Excluir definitivamente",
    help: "Bloqueia o acesso para sempre, cancela os serviços em aberto e apaga os dados pessoais (nome, e-mail, telefone e foto). O histórico é mantido. Não pode ser desfeito.",
  },
};

/** Gestão de usuários pelo administrador: buscar, suspender por prazo, reativar e excluir. */
export function AdminUsersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState(0);
  const [target, setTarget] = useState<{ user: AdminUser; action: Action } | null>(null);
  const [reason, setReason] = useState("");
  const [durationChoice, setDurationChoice] = useState("7");
  const [customDays, setCustomDays] = useState("");

  const usersQuery = useQuery({
    queryKey: ["admin", "users", search, status, role, page],
    queryFn: () =>
      adminApi.users({
        search: search.trim() || undefined,
        status: status || undefined,
        role: role || undefined,
        page,
        size: 20,
      }),
    placeholderData: (previous) => previous,
  });

  const closeModal = () => {
    setTarget(null);
    setReason("");
    setCustomDays("");
    setDurationChoice("7");
  };

  const mutation = useMutation({
    mutationFn: async () => {
      if (!target) throw new Error("Nenhum usuário selecionado.");
      const { user, action } = target;
      if (action === "suspend") {
        return adminApi.suspend(user.id, resolveSuspensionDays(durationChoice, customDays), reason);
      }
      if (action === "reactivate") return adminApi.reactivate(user.id, reason);
      return adminApi.remove(user.id, reason);
    },
    onSuccess: () => {
      toast.success("Decisão aplicada.");
      closeModal();
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: (error) =>
      toast.error(
        error instanceof Error && !("isAxiosError" in error)
          ? error.message
          : getErrorMessage(error, "Não foi possível aplicar a decisão."),
      ),
  });

  const data = usersQuery.data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold text-dark-text">Usuários</h1>
        <p className="mt-2 text-sm text-dark-subtle">
          Suspenda pelo tempo que quiser, reative ou exclua contas. Toda decisão exige um motivo, que é mostrado à pessoa.
        </p>
      </div>

      <Card className="grid gap-3 p-4 sm:grid-cols-[1fr_auto_auto]">
        <input
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(0);
          }}
          placeholder="Buscar por nome ou e-mail"
          className="w-full rounded-xl border border-white/10 bg-dark-background/60 p-3 text-sm text-dark-text"
        />
        <select
          value={role}
          onChange={(event) => {
            setRole(event.target.value);
            setPage(0);
          }}
          className="rounded-xl border border-white/10 bg-dark-background/60 p-3 text-sm text-dark-text"
          aria-label="Tipo de conta"
        >
          <option value="">Todos os tipos</option>
          <option value="cliente">Clientes</option>
          <option value="trabalhador">Profissionais</option>
        </select>
        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(0);
          }}
          className="rounded-xl border border-white/10 bg-dark-background/60 p-3 text-sm text-dark-text"
          aria-label="Situação da conta"
        >
          <option value="">Todas as situações</option>
          <option value="ACTIVE">Ativas</option>
          <option value="SUSPENDED">Suspensas</option>
          <option value="DELETED">Excluídas</option>
        </select>
      </Card>

      {usersQuery.isError && (
        <Card className="p-5 text-sm text-status-danger">
          {getErrorMessage(usersQuery.error, "Não foi possível carregar os usuários.")}
        </Card>
      )}

      <div className="space-y-3">
        {usersQuery.isLoading && <div className="h-40 animate-pulse rounded-[1.5rem] bg-dark-surface" />}
        {data?.content.length === 0 && (
          <Card className="p-8 text-center text-sm text-dark-subtle">Nenhum usuário encontrado.</Card>
        )}
        {data?.content.map((user) => {
          const statusInfo = describeUserStatus(user);
          const deleted = user.accountStatus === "DELETED";
          const suspended = user.accountStatus === "SUSPENDED" && user.blocked;
          return (
            <Card key={user.id} className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <Avatar src={user.avatarUrl ?? undefined} name={user.nome} className="h-12 w-12 rounded-full" />
                <div className="min-w-0">
                  <p className="break-words font-bold text-dark-text">
                    {user.nome}
                    {user.admin && (
                      <span className="ml-2 rounded-full bg-primary/20 px-2 py-0.5 text-[10px] font-bold uppercase text-primary">
                        Admin
                      </span>
                    )}
                  </p>
                  <p className="truncate text-sm text-dark-subtle">
                    {user.email} · {user.role === "trabalhador" ? "Profissional" : "Cliente"} · #{user.id}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusInfo.tone}`}>
                      {statusInfo.label}
                    </span>
                    <span className="text-xs text-dark-subtle">{user.totalServicos} serviço(s)</span>
                  </div>
                  {(suspended || deleted) && user.suspensionReason && (
                    <p className="mt-2 break-words text-xs text-dark-subtle">
                      Motivo: {user.suspensionReason} · desde {formatDateTime(user.suspendedAt)}
                    </p>
                  )}
                </div>
              </div>
              {!user.admin && !deleted && (
                <div className="flex flex-wrap gap-2">
                  {suspended ? (
                    <Button size="sm" variant="outline" onClick={() => setTarget({ user, action: "reactivate" })}>
                      Reativar
                    </Button>
                  ) : (
                    <Button size="sm" variant="outline" onClick={() => setTarget({ user, action: "suspend" })}>
                      Suspender
                    </Button>
                  )}
                  {suspended && (
                    <Button size="sm" variant="outline" onClick={() => setTarget({ user, action: "suspend" })}>
                      Alterar punição
                    </Button>
                  )}
                  <Button size="sm" variant="danger" onClick={() => setTarget({ user, action: "delete" })}>
                    Excluir
                  </Button>
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 text-sm">
          <Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
            Anterior
          </Button>
          <span className="text-dark-subtle">
            Página {data.page + 1} de {data.totalPages} · {data.totalElements} usuários
          </span>
          <Button
            size="sm"
            variant="outline"
            disabled={page + 1 >= data.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Próxima
          </Button>
        </div>
      )}

      <Modal isOpen={!!target} onClose={closeModal} title={target ? actionCopy[target.action].title : ""}>
        {target && (
          <div className="space-y-4">
            <p className="text-sm text-dark-subtle">{actionCopy[target.action].help}</p>
            <p className="font-semibold text-dark-text">
              {target.user.nome} <span className="font-normal text-dark-subtle">({target.user.email})</span>
            </p>
            {target.action === "suspend" && (
              <div className="space-y-2">
                <label htmlFor="admin-suspension-duration" className="block text-sm font-medium text-dark-subtle">
                  Duração da punição
                </label>
                <select
                  id="admin-suspension-duration"
                  value={durationChoice}
                  onChange={(event) => setDurationChoice(event.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-dark-background/60 p-3 text-sm text-dark-text"
                >
                  {suspensionDurations.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                {durationChoice === "custom" && (
                  <input
                    type="number"
                    min={1}
                    max={3650}
                    value={customDays}
                    onChange={(event) => setCustomDays(event.target.value)}
                    placeholder="Quantidade de dias"
                    className="w-full rounded-xl border border-white/10 bg-dark-background/60 p-3 text-sm text-dark-text"
                  />
                )}
              </div>
            )}
            <div className="space-y-2">
              <label htmlFor="admin-decision-reason" className="block text-sm font-medium text-dark-subtle">
                Motivo (mostrado para a pessoa)
              </label>
              <textarea
                id="admin-decision-reason"
                value={reason}
                onChange={(event) => setReason(event.target.value.slice(0, 2000))}
                rows={4}
                className="w-full rounded-xl border border-white/10 bg-dark-background/60 p-3 text-sm text-dark-text"
              />
            </div>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button variant="outline" onClick={closeModal}>
                Voltar
              </Button>
              <Button
                variant={target.action === "reactivate" ? "primary" : "danger"}
                disabled={!reason.trim() || mutation.isPending}
                onClick={() => mutation.mutate()}
              >
                {mutation.isPending ? "Salvando..." : actionCopy[target.action].confirm}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
