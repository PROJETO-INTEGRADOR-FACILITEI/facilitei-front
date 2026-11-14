import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Modal } from "../components/ui/Modal";
import { StatusBadge } from "../components/ui/StatusBadge";
import { getErrorMessage } from "../lib/httpError";
import { terminalServiceStatuses } from "../lib/serviceStatus";
import { adminApi, type AdminService } from "../lib/adminManagement";

const statusFilters = [
  ["", "Todos"],
  ["EM_ANDAMENTO", "Em andamento"],
  ["PENDENTE_APROVACAO", "Aguardando aprovação"],
  ["FINALIZADO", "Finalizados"],
  ["CANCELADO", "Cancelados"],
] as const;

/** Visão de todos os serviços do sistema, com cancelamento administrativo. */
export function AdminServicesPage() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [target, setTarget] = useState<AdminService | null>(null);
  const [reason, setReason] = useState("");

  const overviewQuery = useQuery({ queryKey: ["admin", "overview"], queryFn: adminApi.overview });
  const servicesQuery = useQuery({
    queryKey: ["admin", "services", status],
    queryFn: () => adminApi.services({ status: status || undefined }),
    refetchInterval: 30_000,
  });

  const cancel = useMutation({
    mutationFn: () => adminApi.cancelService(target!.id, reason),
    onSuccess: () => {
      toast.success("Serviço cancelado. Cliente e profissional foram avisados.");
      setTarget(null);
      setReason("");
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: (error) => toast.error(getErrorMessage(error, "Não foi possível cancelar o serviço.")),
  });

  const term = search.trim().toLowerCase();
  const services = (servicesQuery.data ?? []).filter(
    (s) =>
      !term ||
      s.titulo.toLowerCase().includes(term) ||
      s.clienteNome.toLowerCase().includes(term) ||
      s.trabalhadorNome.toLowerCase().includes(term) ||
      String(s.id) === term,
  );
  const overview = overviewQuery.data;
  const kpis = [
    ["Abertos", overview?.servicosAbertos],
    ["Concluídos", overview?.servicosConcluidos],
    ["Cancelados", overview?.servicosCancelados],
    ["Pedidos em análise", overview?.solicitacoesPendentes],
    ["Contas suspensas", overview?.suspensos],
  ] as const;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold text-dark-text">Serviços</h1>
        <p className="mt-2 text-sm text-dark-subtle">Acompanhe todos os serviços da plataforma e intervenha quando necessário.</p>
      </div>

      <section className="grid gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {kpis.map(([label, value]) => (
          <Card key={label} className="p-4">
            <p className="text-xs font-semibold text-dark-subtle">{label}</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-dark-text">{value ?? "—"}</p>
          </Card>
        ))}
      </section>

      <Card className="flex flex-col gap-3 p-4 sm:flex-row">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscar por título, cliente, profissional ou nº"
          className="w-full rounded-xl border border-white/10 bg-dark-background/60 p-3 text-sm text-dark-text"
        />
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="rounded-xl border border-white/10 bg-dark-background/60 p-3 text-sm text-dark-text"
          aria-label="Filtrar por status"
        >
          {statusFilters.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </Card>

      <div className="space-y-3">
        {servicesQuery.isLoading && <div className="h-40 animate-pulse rounded-[1.5rem] bg-dark-surface" />}
        {servicesQuery.isError && (
          <Card className="p-5 text-sm text-status-danger">
            {getErrorMessage(servicesQuery.error, "Não foi possível carregar os serviços.")}
          </Card>
        )}
        {!servicesQuery.isLoading && services.length === 0 && (
          <Card className="p-8 text-center text-sm text-dark-subtle">Nenhum serviço encontrado.</Card>
        )}
        {services.map((service) => (
          <Card key={service.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="break-words font-bold text-dark-text">
                #{service.id} · {service.titulo}
              </p>
              <p className="text-sm text-dark-subtle">
                Cliente: {service.clienteNome} · Profissional: {service.trabalhadorNome}
              </p>
              <div className="mt-2">
                <StatusBadge status={service.statusServico} />
              </div>
              {service.motivoCancelamento && (
                <p className="mt-2 break-words text-xs text-dark-subtle">Motivo: {service.motivoCancelamento}</p>
              )}
            </div>
            {!terminalServiceStatuses.includes(service.statusServico) && (
              <Button size="sm" variant="danger" onClick={() => setTarget(service)}>
                Cancelar serviço
              </Button>
            )}
          </Card>
        ))}
      </div>

      <Modal
        isOpen={!!target}
        onClose={() => {
          setTarget(null);
          setReason("");
        }}
        title="Cancelar serviço"
      >
        <div className="space-y-4">
          <p className="text-sm text-dark-subtle">
            O cliente e o profissional recebem uma notificação com o motivo, e o aviso também aparece no chat.
          </p>
          <p className="font-semibold text-dark-text">{target?.titulo}</p>
          <textarea
            value={reason}
            onChange={(event) => setReason(event.target.value.slice(0, 500))}
            rows={3}
            placeholder="Motivo do cancelamento"
            className="w-full rounded-xl border border-white/10 bg-dark-background/60 p-3 text-sm text-dark-text"
          />
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              variant="outline"
              onClick={() => {
                setTarget(null);
                setReason("");
              }}
            >
              Voltar
            </Button>
            <Button variant="danger" disabled={!reason.trim() || cancel.isPending} onClick={() => cancel.mutate()}>
              {cancel.isPending ? "Cancelando..." : "Confirmar cancelamento"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
