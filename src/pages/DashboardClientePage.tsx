import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { formatTipoServico } from "../types/api";
import { useProfissoes } from "../lib/profissoes";
import { motion, LayoutGroup, AnimatePresence } from "framer-motion";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Typography } from "../components/ui/Typography";
import { useAuthStore } from "../store/useAuthStore";
import type {
  Servico,
  Trabalhador,
  StatusServico,
  AvaliacaoServico,
  SolicitacaoServico,
} from "../types/api";
import { Avatar } from "../components/ui/Avatar";
import { Modal } from "../components/ui/Modal";
import { toast } from "react-hot-toast";
import { getErrorMessage } from "../lib/httpError";
import { useNavigate } from "react-router-dom";
import { TrabalhadorCard } from "../components/ui/TrabalhadorCard";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  BriefcaseIcon,
  CheckIcon,
  CogIcon,
  StarIcon,
  WrenchScrewdriverIcon,
  XMarkIcon,

} from "../components/ui/Icons";
import { AvaliacaoModal } from "../components/ui/AvaliacaoModal";
import { get, post, put } from "../lib/api";
import { StatusBadge } from "../components/ui/StatusBadge";
import { terminalServiceStatuses } from "../lib/serviceStatus";
import { panelProfessionalsPath } from "../lib/professionalNavigation";

// --- FETCHERS MANTIDOS IGUAIS ---
const fetchServicosCliente = async (clienteId: string): Promise<Servico[]> =>
  get<Servico[]>(`/servicos/por-cliente/${clienteId}`);
const updateServicoStatus = async ({
  id,
  status,
}: {
  id: string;
  status: StatusServico;
}) => {
  const currentService = await get<Servico>(`/servicos/${id}`);
  const requestDTO = { ...currentService, statusServico: status };
  return put(`/servicos/${id}`, requestDTO);
};
const fetchSolicitacoesCliente = async (): Promise<SolicitacaoServico[]> =>
  get<SolicitacaoServico[]>("/solicitacoes-servico");

type CancelTarget =
  | { kind: "solicitacao"; id: string; titulo: string }
  | { kind: "servico"; id: string; titulo: string };

const formatTipo = (tipo: string) => formatTipoServico(tipo).toLowerCase();

const fetchTrabalhadores = async (): Promise<Trabalhador[]> =>
  get<Trabalhador[]>("/trabalhadores/listar");
const fetchServicosAvaliados = async (
  clienteId: string
): Promise<AvaliacaoServico[]> =>
  get<AvaliacaoServico[]>(`/clientes/avaliacaoservico/${clienteId}`);

// --- VARIANTES ---
const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export function DashboardClientePage() {
  // Garante os nomes das profissões (inclui as criadas pelos profissionais).
  useProfissoes();
  const { user, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [reviewingService, setReviewingService] = useState<Servico | null>(
    null
  );
  const hasPromptedReviewAutomatically = useRef(false);
  const clienteId = user?.role === "cliente" ? user.id : undefined;

  const { data: servicos, isLoading: isLoadingServicos } = useQuery<Servico[]>({
    queryKey: ["servicosCliente", clienteId],
    queryFn: () => fetchServicosCliente(clienteId!),
    enabled: !!clienteId && isAuthenticated,
    refetchInterval: 3000,
  });

  // Pedidos enviados que o profissional ainda não respondeu ("Em análise")
  const { data: solicitacoes } = useQuery<SolicitacaoServico[]>({
    queryKey: ["solicitacoesCliente", clienteId],
    queryFn: fetchSolicitacoesCliente,
    enabled: !!clienteId && isAuthenticated,
    refetchInterval: 5000,
  });
  const solicitacoesEmAnalise = useMemo(
    () =>
      (solicitacoes ?? [])
        .filter((s) => s.status === "PENDENTE")
        .sort((a, b) => Number(b.id) - Number(a.id)),
    [solicitacoes],
  );
  const solicitacoesRecusadas = useMemo(
    () =>
      (solicitacoes ?? [])
        .filter((s) => s.status === "RECUSADA" || (s.status === "CANCELADA" && !s.servicoId))
        .sort((a, b) => Number(b.id) - Number(a.id))
        .slice(0, 6),
    [solicitacoes],
  );

  const [cancelTarget, setCancelTarget] = useState<CancelTarget | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const cancelMutation = useMutation({
    mutationFn: async (target: CancelTarget) =>
      target.kind === "solicitacao"
        ? post(`/solicitacoes-servico/${target.id}/cancelar`, { motivo: cancelReason || null })
        : post(`/servicos/${target.id}/cancelar`, { motivo: cancelReason }),
    onSuccess: (_data, target) => {
      toast.success(target.kind === "solicitacao" ? "Pedido cancelado." : "Serviço cancelado.");
      setCancelTarget(null);
      setCancelReason("");
      queryClient.invalidateQueries({ queryKey: ["solicitacoesCliente", clienteId] });
      queryClient.invalidateQueries({ queryKey: ["servicosCliente", clienteId] });
    },
    onError: (error) => toast.error(getErrorMessage(error, "Não foi possível cancelar.")),
  });

  const { data: trabalhadores, isLoading: isLoadingTrabalhadores } = useQuery<
    Trabalhador[]
  >({
    queryKey: ["trabalhadores"],
    queryFn: fetchTrabalhadores,
  });

  const { data: servicosAvaliados } = useQuery({
    queryKey: ["servicosAvaliados", clienteId],
    queryFn: () => fetchServicosAvaliados(clienteId!),
    enabled: !!clienteId && isAuthenticated,
  });

  const servicoMutation = useMutation({
    mutationFn: updateServicoStatus,
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["servicosCliente", clienteId],
      });
      queryClient.invalidateQueries({
        queryKey: ["servicosAvaliados", clienteId],
      });
      queryClient.invalidateQueries({ queryKey: ["workerData"] });

      if (variables.status === "FINALIZADO") {
        const servicoFinalizado = servicos?.find(
          (servico) => servico.id === variables.id
        );

        if (servicoFinalizado) {
          hasPromptedReviewAutomatically.current = true;
          setReviewingService(servicoFinalizado);
        }
      }
    },
  });

  const reviewedServiceIds = useMemo(
    () => new Set(servicosAvaliados?.map((av) => String(av.servicoId))),
    [servicosAvaliados]
  );

  const [servicosAtivos, servicosFinalizados] = useMemo(() => {
    if (!servicos) return [[], []];
    return [
      servicos.filter(
        (service) => !terminalServiceStatuses.includes(service.statusServico),
      ),
      servicos.filter((service) =>
        terminalServiceStatuses.includes(service.statusServico),
      ),
    ];
  }, [servicos]);

  const primeiroNome = user?.nome.split(" ")[0] || "Visitante";
  const isLoading =
    isLoadingTrabalhadores || (isAuthenticated && isLoadingServicos);

  useEffect(() => {
    if (
      hasPromptedReviewAutomatically.current ||
      reviewingService ||
      !servicos ||
      servicosAvaliados === undefined
    ) {
      return;
    }

    const servicoPendenteDeAvaliacao = servicos.find(
      (servico) =>
        servico.statusServico === "FINALIZADO" &&
        !reviewedServiceIds.has(String(servico.id))
    );

    if (servicoPendenteDeAvaliacao) {
      hasPromptedReviewAutomatically.current = true;
      setReviewingService(servicoPendenteDeAvaliacao);
    }
  }, [reviewedServiceIds, reviewingService, servicos, servicosAvaliados]);

  if (isLoading)
    return (
      <div className="flex justify-center py-32">
        <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );

  return (
    <>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-6 sm:space-y-8 lg:space-y-10"
      >
        {/* HEADER */}
        <div className="flex flex-col items-stretch justify-between gap-4 border-b border-primary/10 pb-5 md:flex-row md:items-end md:gap-6 md:pb-6">
          <motion.div variants={itemVariants}>
            <Typography
              as="h1"
              className="!text-3xl md:!text-4xl bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60"
            >
              {isAuthenticated
                ? `Olá, ${primeiroNome}`
                : "Bem-vindo ao Facilitei"}
            </Typography>
            <p className="text-dark-subtle mt-2 text-lg">
              {isAuthenticated
                ? "Gerencie seus projetos e contratações."
                : "Conecte-se aos melhores profissionais."}
            </p>
          </motion.div>
          <motion.div
            variants={itemVariants}
            className="flex w-full flex-col gap-2 min-[380px]:flex-row md:w-auto md:gap-3"
          >
            {isAuthenticated && (
              <Button
                variant="outline"
                size="md"
                onClick={() => navigate("/painel/configuracoes")}
              >
                <CogIcon className="w-6 h-6" />
              </Button>
            )}
            <Button
              variant="secondary"
              size="lg"
              className="w-full shadow-glow-accent sm:w-auto"
              onClick={() => navigate(panelProfessionalsPath)}
            >
              {isAuthenticated ? "Novo Pedido +" : "Explorar Profissionais"}
            </Button>
          </motion.div>
        </div>

        {/* DASHBOARD CONTENT */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
          {isAuthenticated ? (
            <section className="lg:col-span-2 space-y-6">
              {solicitacoesEmAnalise.length > 0 && (
                <div className="space-y-3">
                  <Typography as="h2" className="!text-2xl">
                    Pedidos em análise
                  </Typography>
                  <p className="text-sm text-dark-subtle">
                    O profissional ainda vai aceitar ou recusar. Você recebe uma notificação assim que ele responder.
                  </p>
                  {solicitacoesEmAnalise.map((sol) => (
                    <div
                      key={sol.id}
                      className="flex flex-col gap-4 rounded-[1.25rem] border border-l-4 border-violet-400/30 border-l-violet-400 bg-dark-surface/90 p-4 shadow-soft sm:flex-row sm:items-center sm:justify-between sm:p-5"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <Avatar
                          src={sol.trabalhadorAvatarUrl ?? undefined}
                          name={sol.trabalhadorNome ?? undefined}
                          className="h-12 w-12 rounded-full"
                        />
                        <div className="min-w-0">
                          <p className="break-words font-bold text-white">
                            {sol.titulo || `Pedido de ${formatTipo(sol.tipoServico)}`}
                          </p>
                          <p className="truncate text-sm text-dark-subtle">
                            {sol.trabalhadorNome}
                            {sol.dataSolicitacao &&
                              ` · enviado em ${new Date(sol.dataSolicitacao).toLocaleDateString("pt-BR")}`}
                          </p>
                          <span className="mt-2 inline-flex items-center gap-2 rounded-full border border-violet-400/40 bg-violet-400/10 px-3 py-1 text-xs font-semibold text-violet-300">
                            <span className="h-2 w-2 animate-pulse rounded-full bg-violet-300" />
                            Em análise pelo profissional
                          </span>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="!border-status-danger !text-status-danger hover:bg-status-danger/10"
                        onClick={() =>
                          setCancelTarget({
                            kind: "solicitacao",
                            id: sol.id,
                            titulo: sol.titulo || `Pedido de ${formatTipo(sol.tipoServico)}`,
                          })
                        }
                      >
                        Cancelar pedido
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              {solicitacoesRecusadas.length > 0 && (
                <div className="space-y-2">
                  {solicitacoesRecusadas.map((sol) => (
                    <p
                      key={sol.id}
                      className="rounded-xl border border-white/10 bg-dark-surface/60 px-4 py-3 text-sm text-dark-subtle"
                    >
                      {sol.status === "RECUSADA"
                        ? `${sol.trabalhadorNome ?? "O profissional"} não pôde aceitar seu pedido de ${formatTipo(sol.tipoServico)}.`
                        : `Você cancelou o pedido de ${formatTipo(sol.tipoServico)}.`}
                    </p>
                  ))}
                </div>
              )}

              <motion.div
                variants={itemVariants}
                className="flex items-center gap-3 mb-2"
              >
                <div className="bg-primary/10 p-2 rounded-lg">
                  <WrenchScrewdriverIcon className="w-6 h-6 text-primary" />
                </div>
                <Typography as="h2" className="!text-2xl">
                  Serviços em Andamento
                </Typography>
              </motion.div>

              <LayoutGroup>
                <motion.div className="space-y-4">
                  {servicosAtivos.length > 0 ? (
                    servicosAtivos.map((servico) => (
                      <Card
                        key={servico.id}
                        variants={itemVariants}
                        layout
                        className={`border-l-4 p-4 sm:p-6 ${
                          servico.statusServico === "PENDENTE_APROVACAO"
                            ? "border-l-status-pending"
                            : "border-l-primary"
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row justify-between gap-4">
                          <div>
                            <h3 className="text-xl font-bold text-white mb-1">
                              {servico.titulo}
                            </h3>
                            <div className="flex items-center gap-3 mt-2">
                              <StatusBadge status={servico.statusServico} />
                            </div>
                          </div>

                          <div className="flex items-center gap-2 self-start sm:self-center w-full sm:w-auto">
                            {servico.statusServico === "PENDENTE_APROVACAO" ? (
                              <>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="!border-status-danger !text-status-danger hover:bg-status-danger/10 w-1/2 sm:w-auto"
                                  onClick={() =>
                                    servicoMutation.mutate({
                                      id: servico.id,
                                      status: "EM_ANDAMENTO",
                                    })
                                  }
                                >
                                  <XMarkIcon className="w-4 h-4 mr-1" />{" "}
                                  Contestar
                                </Button>
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  className="w-1/2 sm:w-auto"
                                  onClick={() =>
                                    servicoMutation.mutate({
                                      id: servico.id,
                                      status: "FINALIZADO",
                                    })
                                  }
                                >
                                  <CheckIcon className="w-4 h-4 mr-1" /> Aprovar
                                </Button>
                              </>
                            ) : servico.statusServico === "EM_ANDAMENTO" ? (
                              <Button
                                size="sm"
                                variant="primary"
                                className="w-full"
                                onClick={() =>
                                  navigate(`/painel/chat/${servico.id}`)
                                }
                              >
                                Abrir Chat
                              </Button>
                            ) : (
                              <span className="text-sm text-dark-subtle italic">
                                Aguardando profissional...
                              </span>
                            )}
                          </div>
                        </div>
                        {servico.trabalhadorNome && (
                          <p className="mt-2 text-sm text-dark-subtle">
                            Profissional: {servico.trabalhadorNome}
                          </p>
                        )}
                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/painel/suporte?novo=disputa&servicoId=${servico.id}`)
                            }
                            className="text-xs font-semibold text-dark-subtle transition hover:text-primary"
                          >
                            Precisa de ajuda? Abrir disputa
                          </button>
                          {servico.statusServico !== "PENDENTE_APROVACAO" && (
                            <button
                              type="button"
                              onClick={() =>
                                setCancelTarget({ kind: "servico", id: servico.id, titulo: servico.titulo })
                              }
                              className="text-xs font-semibold text-status-danger transition hover:underline"
                            >
                              Cancelar serviço
                            </button>
                          )}
                        </div>
                      </Card>
                    ))
                  ) : (
                    <Card className="text-center py-12 border-dashed border-white/10 bg-transparent">
                      <p className="text-dark-subtle">
                        Nenhum serviço ativo no momento.
                      </p>
                    </Card>
                  )}
                </motion.div>
              </LayoutGroup>
            </section>
          ) : (
            <section className="lg:col-span-2">
              <Card className="flex h-full flex-col items-center justify-center border-primary/20 bg-gradient-to-br from-dark-surface to-primary/5 p-6 text-center sm:p-12">
                <BriefcaseIcon className="w-20 h-20 text-primary/40 mb-6" />
                <h2 className="text-3xl font-bold text-white mb-4">
                  Faça login para começar
                </h2>
                <p className="text-dark-subtle max-w-md mx-auto mb-8">
                  Acompanhe seus serviços, converse com profissionais e avalie o
                  trabalho realizado.
                </p>
                <Button variant="outline" onClick={() => navigate("/login")}>
                  Entrar na Conta
                </Button>
              </Card>
            </section>
          )}

          {/* SIDEBAR / DESTAQUES */}
          <aside className="space-y-6">
            <motion.div variants={itemVariants}>
              <Typography
                as="h2"
                className="!text-xl mb-4 flex items-center gap-2"
              >
                <StarIcon className="h-5 w-5 text-accent" /> Profissionais em Alta
              </Typography>
              <div className="grid gap-4">
                {trabalhadores?.slice(0, 3).map((t) => (
                  <TrabalhadorCard key={t.id} trabalhador={t} />
                ))}
              </div>
            </motion.div>
          </aside>
        </div>

        {/* HISTÓRICO */}
        {isAuthenticated && servicosFinalizados.length > 0 && (
          <section>
            <motion.div
              variants={itemVariants}
              className="mb-4 border-t border-white/10 pt-8"
            >
              <Typography as="h2" className="!text-2xl">
                Histórico Finalizado
              </Typography>
            </motion.div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {servicosFinalizados.map((servico) => {
                const isReviewed = reviewedServiceIds.has(String(servico.id));
                return (
                  <Card
                    key={servico.id}
                    className={`flex flex-col gap-4 p-5 min-[390px]:flex-row min-[390px]:items-center min-[390px]:justify-between ${
                      isReviewed ? "opacity-60" : "border-accent/30"
                    }`}
                  >
                    <div className="min-w-0">
                      <h4 className="break-words font-bold">{servico.titulo}</h4>
                      <div className="mt-2">
                        <StatusBadge status={servico.statusServico} />
                      </div>
                      {servico.motivoCancelamento && (
                        <p className="mt-2 break-words text-xs text-dark-subtle">
                          Motivo: {servico.motivoCancelamento}
                        </p>
                      )}
                    </div>
                    {servico.statusServico !== "FINALIZADO" ? null : isReviewed ? (
                      <span className="text-xs text-accent flex items-center">
                        <CheckIcon className="w-3 h-3 mr-1" /> Avaliado
                      </span>
                    ) : (
                      <Button
                        size="sm"
                        variant="secondary"
                        className="w-full min-[390px]:w-auto"
                        onClick={() => setReviewingService(servico)}
                      >
                        Avaliar
                      </Button>
                    )}
                  </Card>
                );
              })}
            </div>
          </section>
        )}
      </motion.div>

      <Modal
        isOpen={!!cancelTarget}
        onClose={() => {
          setCancelTarget(null);
          setCancelReason("");
        }}
        title={cancelTarget?.kind === "servico" ? "Cancelar serviço" : "Cancelar pedido"}
      >
        <div className="space-y-4">
          <p className="text-sm text-dark-subtle">
            {cancelTarget?.kind === "servico"
              ? "O profissional será avisado e o serviço será encerrado. Conte o motivo para ele entender."
              : "O pedido será retirado da fila do profissional."}
          </p>
          <p className="font-semibold text-white">{cancelTarget?.titulo}</p>
          <textarea
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value.slice(0, 500))}
            rows={3}
            placeholder={
              cancelTarget?.kind === "servico"
                ? "Motivo do cancelamento (obrigatório)"
                : "Motivo (opcional)"
            }
            className="w-full rounded-xl border border-white/10 bg-dark-background/60 p-3 text-sm text-white outline-none focus:border-primary"
          />
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              variant="outline"
              onClick={() => {
                setCancelTarget(null);
                setCancelReason("");
              }}
            >
              Voltar
            </Button>
            <Button
              className="!bg-status-danger !text-white"
              disabled={
                cancelMutation.isPending ||
                (cancelTarget?.kind === "servico" && !cancelReason.trim())
              }
              onClick={() => cancelTarget && cancelMutation.mutate(cancelTarget)}
            >
              {cancelMutation.isPending ? "Cancelando..." : "Confirmar cancelamento"}
            </Button>
          </div>
        </div>
      </Modal>

      <AnimatePresence>
        {reviewingService && (
          <AvaliacaoModal
            servico={reviewingService}
            onClose={() => setReviewingService(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
}
