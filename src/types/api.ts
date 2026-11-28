// Tipos sincronizados com os contratos da API Java.

export interface Endereco {
  rua: string;
  numero: string;
  bairro: string;
  cidade: string;
  estado: string;
  cep: string;
}

export interface LegalAcceptanceRequest {
  adultConfirmed: boolean;
  documents: Array<{
    type: "TERMS" | "PRIVACY" | "SUBSCRIPTION";
    version: string;
    sha256: string;
  }>;
}

export interface Trabalhador {
  id: string;
  nome: string;
  email: string;
  senha?: string;
  avatarUrl: string;
  telefone: string;
  endereco: Endereco;
  disponibilidade: string;
  notaTrabalhador: number;
  avaliacoesPorServico: ResumoAvaliacaoTipoServico[];
  servicos: TipoServico[];
  servicoPrincipal: TipoServico;
  sobre?: string;
}

export interface Cliente {
  id: string;
  nome: string;
  email: string;
  senha?: string;
  telefone: string;
  avatarUrl: string;
  notaCliente: number;
  endereco: Endereco;
}

export type ClienteUpdate = Pick<
  Cliente,
  "nome" | "email" | "telefone" | "avatarUrl" | "endereco"
>;

export interface ClienteResumo {
  id: string;
  nome: string;
  avatarUrl?: string;
  /** Média das notas dadas por profissionais (null = sem avaliações). */
  notaCliente?: number | null;
  quantidadeAvaliacoes?: number;
  servicosConcluidos?: number;
  avaliacoesRecentes?: {
    nota: number;
    comentario?: string | null;
    autorNome?: string | null;
    data?: string | null;
  }[];
}

/**
 * Código da profissão (ex.: "PEDREIRO", "MONTADOR_DE_MOVEIS"). É string porque
 * a lista vem da API (/profissoes) e os profissionais podem criar novas.
 */
export type TipoServico = string;

export interface ResumoAvaliacaoTipoServico {
  tipoServico: TipoServico;
  media: number;
  quantidadeAvaliacoes: number;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  page: number;
  size: number;
  first: boolean;
  last: boolean;
}

// Nomes das profissões para mostrar na tela. Começa com as fixas e recebe as
// personalizadas via registerProfissaoLabels quando a lista chega da API.
const profissaoLabels = new Map<string, string>([
  ["PEDREIRO", "Pedreiro"],
  ["ELETRICISTA", "Eletricista"],
  ["ENCANADOR", "Encanador"],
  ["PINTOR", "Pintor"],
  ["GESSEIRO", "Gesseiro"],
  ["AZULEJISTA", "Azulejista"],
  ["MARCENEIRO", "Marceneiro"],
  ["SERRALHEIRO", "Serralheiro"],
  ["DIARISTA", "Diarista"],
  ["FAXINEIRA", "Faxineira"],
  ["PASSADEIRA", "Passadeira"],
  ["COZINHEIRA", "Cozinheira"],
  ["CUIDADOR_IDOSOS", "Cuidador de idosos"],
  ["BABA", "Babá"],
  ["TECNICO_INFORMATICA", "Técnico de informática"],
  ["TECNICO_ELETRODOMESTICOS", "Técnico de eletrodomésticos"],
  ["INSTALADOR_AR_CONDICIONADO", "Instalador de ar-condicionado"],
  ["TECNICO_REDES", "Técnico de redes"],
  ["INSTALADOR_CAMERAS", "Instalador de câmeras"],
  ["JARDINEIRO", "Jardineiro"],
  ["PAISAGISTA", "Paisagista"],
  ["DEDETIZADOR", "Dedetizador"],
  ["LIMPADOR_PISCINA", "Limpador de piscina"],
  ["REFORCO_ESCOLAR", "Reforço escolar"],
  ["AULAS_INGLES", "Aulas de inglês"],
  ["AULAS_MUSICA", "Aulas de música"],
  ["AULAS_INFORMATICA", "Aulas de informática"],
  ["PERSONAL_TRAINER", "Personal trainer"],
]);

// Mexe em estado global (o Map acima e o array de "Outras profissões"); quem chama
// é o listarProfissoes, então as telas usam useProfissoes para ver os nomes novos.
export const registerProfissaoLabels = (
  lista: { codigo: string; nome: string; personalizada?: boolean }[],
) => {
  for (const p of lista) profissaoLabels.set(p.codigo, p.nome);
  const outras = serviceCategories["Outras profissões"];
  outras.splice(0, outras.length, ...lista.filter((p) => p.personalizada).map((p) => p.codigo));
};

export const formatTipoServico = (tipoServico: TipoServico | null | undefined): string => {
  if (!tipoServico) return "";
  const label = profissaoLabels.get(tipoServico);
  if (label) return label;
  // Código desconhecido (ex.: profissão nova ainda não carregada) ou nome digitado.
  if (!/^[A-Z0-9_]+$/.test(tipoServico)) return tipoServico;
  const texto = tipoServico.toLowerCase().replace(/_/g, " ");
  return texto.charAt(0).toUpperCase() + texto.slice(1);
};

// Profissões fixas da plataforma (lista padrão).
export const allServicosList: TipoServico[] = [
  "PEDREIRO",
  "ELETRICISTA",
  "ENCANADOR",
  "PINTOR",
  "GESSEIRO",
  "AZULEJISTA",
  "MARCENEIRO",
  "SERRALHEIRO",
  "DIARISTA",
  "FAXINEIRA",
  "PASSADEIRA",
  "COZINHEIRA",
  "CUIDADOR_IDOSOS",
  "BABA",
  "TECNICO_INFORMATICA",
  "TECNICO_ELETRODOMESTICOS",
  "INSTALADOR_AR_CONDICIONADO",
  "TECNICO_REDES",
  "INSTALADOR_CAMERAS",
  "JARDINEIRO",
  "PAISAGISTA",
  "DEDETIZADOR",
  "LIMPADOR_PISCINA",
  "REFORCO_ESCOLAR",
  "AULAS_INGLES",
  "AULAS_MUSICA",
  "AULAS_INFORMATICA",
  "PERSONAL_TRAINER",
];

// Categorias usadas nos filtros e nos ícones.
export type CategoriaGrupo =
  | "Construção e Reformas"
  | "Serviços Domésticos"
  | "Serviços Técnicos"
  | "Jardinagem e Exteriores"
  | "Educação e Aulas"
  | "Outras profissões";

export const serviceCategories: Record<CategoriaGrupo, TipoServico[]> = {
  "Construção e Reformas": [
    "PEDREIRO",
    "ELETRICISTA",
    "ENCANADOR",
    "PINTOR",
    "GESSEIRO",
    "AZULEJISTA",
    "MARCENEIRO",
    "SERRALHEIRO",
  ],
  "Serviços Domésticos": [
    "DIARISTA",
    "FAXINEIRA",
    "PASSADEIRA",
    "COZINHEIRA",
    "CUIDADOR_IDOSOS",
    "BABA",
  ],
  "Serviços Técnicos": [
    "TECNICO_INFORMATICA",
    "TECNICO_ELETRODOMESTICOS",
    "INSTALADOR_AR_CONDICIONADO",
    "TECNICO_REDES",
    "INSTALADOR_CAMERAS",
  ],
  "Jardinagem e Exteriores": [
    "JARDINEIRO",
    "PAISAGISTA",
    "DEDETIZADOR",
    "LIMPADOR_PISCINA",
  ],
  "Educação e Aulas": [
    "REFORCO_ESCOLAR",
    "AULAS_INGLES",
    "AULAS_MUSICA",
    "AULAS_INFORMATICA",
    "PERSONAL_TRAINER",
  ],
  // Preenchida com as profissões criadas pelos profissionais quando a lista chega da API.
  "Outras profissões": [],
};

export const allCategoryGroups = Object.keys(
  serviceCategories
) as CategoriaGrupo[];

export type StatusServico =
  | "SOLICITADO" // Cliente enviou, mas trabalhador não viu
  | "AGUARDANDO_CONTATO"
  | "EM_ANALISE"
  | "APROVADO"
  | "PENDENTE" // Está na fila do trabalhador
  | "EM_ANDAMENTO" // Trabalhador aceitou
  | "PAUSADO"
  | "PENDENTE_APROVACAO" // Trabalhador solicitou finalização, cliente precisa aprovar
  | "FINALIZADO" // Trabalhador concluiu
  | "CANCELADO" // Cliente ou Trabalhador cancelou
  | "NAO_COMPARECEU"
  | "RECUSADO"; // Trabalhador recusou

export interface Servico {
  id: string;
  titulo: string;
  descricao: string;
  trabalhadorId: string;
  clienteId: string;
  disponibilidadeId: number;
  tipoServico: TipoServico;
  statusServico: StatusServico;
  cliente?: ClienteResumo;
  motivoCancelamento?: string | null;
  trabalhadorNome?: string | null;
  trabalhadorAvatarUrl?: string | null;
}

export type StatusSolicitacao =
  | "PENDENTE"
  | "ACEITA"
  | "RECUSADA"
  | "EM_ANDAMENTO"
  | "CONCLUIDA"
  | "CANCELADA";

export interface SolicitacaoServico {
  id: string;
  clienteId: string;
  trabalhadorId: string;
  servicoId?: string | null;
  tipoServico: TipoServico;
  descricao: string;
  status: StatusSolicitacao;
  cliente: ClienteResumo;
  titulo?: string | null;
  servicoOferecidoId?: string | null;
  trabalhadorNome?: string | null;
  trabalhadorAvatarUrl?: string | null;
  dataSolicitacao?: string | null;
  motivoCancelamento?: string | null;
}

/** Serviço criado pelo próprio profissional (além das categorias fixas). */
export interface ServicoOferecido {
  id: string;
  trabalhadorId: string;
  titulo: string;
  descricao: string;
  preco?: number | null;
  tipoServico?: TipoServico | null;
}

export interface AvaliacaoServico {
  id?: string; // vazio ao criar
  clienteId: string;
  servicoId: string;
  tipoServico: TipoServico;
  nota: number;
  comentario: string;
  fotos?: string[];
  data?: string;
  clienteNome?: string;
}

export interface AvaliacaoTrabalhador {
  id?: string;
  clienteId: string;
  trabalhadorId: string;
  servicoId: string;
  nota: number;
  comentario: string;
  fotos?: string[];
  clienteNome?: string; // Para exibição
}

export interface AvaliacaoCliente {
  id?: string;
  trabalhadorId: string;
  clienteId: string;
  servicoId: string;
  nota: number;
  comentario: string;
  fotos?: string[];
  trabalhadorNome?: string; // Para exibição
}

export interface AssinaturaPrestador {
  status: string;
  ativa: boolean;
  ativaAte: string | null;
  checkoutUrl: string | null;
  valorCentavos: number | null;
  cobrancaHabilitada: boolean;
  paymentMode: "TEST" | "LIVE";
  testEnvironment: boolean;
}

export interface PortfolioItem {
  id: string;
  trabalhadorId: string;
  url: string;
  tipoServico?: TipoServico;
  descricao?: string;
}

export type NotificationType =
  | "NEW_REQUEST"
  | "REQUEST_ACCEPTED"
  | "REQUEST_DECLINED"
  | "STATUS_CHANGED"
  | "APPROVAL_REQUIRED"
  | "NEW_MESSAGE"
  | "NEW_SUPPORT_CASE"
  | "SUPPORT_UPDATE"
  | "SYSTEM";

export interface AppNotification {
  id: number;
  type: NotificationType;
  title: string;
  message: string;
  actionUrl?: string;
  createdAt: string;
  read: boolean;
}

export type AccountStatus = "ACTIVE" | "SUSPENDED" | "DELETED";
export type SupportCaseType = "SUPORTE" | "DENUNCIA" | "DISPUTA";
export type SupportCategory =
  | "COMPORTAMENTO_INADEQUADO"
  | "FRAUDE_GOLPE"
  | "NAO_COMPARECIMENTO"
  | "PAGAMENTO_COBRANCA"
  | "QUALIDADE_SERVICO"
  | "SEGURANCA"
  | "CONTA_ACESSO"
  | "OUTRO";
export type SupportStatus =
  | "ABERTO"
  | "EM_ANALISE"
  | "AGUARDANDO_USUARIO"
  | "RESOLVIDO"
  | "REJEITADO";
export type SupportPriority = "BAIXA" | "NORMAL" | "ALTA" | "URGENTE";
export type SupportEventType =
  | "CRIADO"
  | "ATRIBUIDO"
  | "STATUS_ALTERADO"
  | "PRIORIDADE_ALTERADA"
  | "RESPOSTA_ENVIADA"
  | "NOTA_INTERNA"
  | "USUARIO_SUSPENSO"
  | "USUARIO_REATIVADO";

export interface SupportCaseSummary {
  id: number;
  protocol: string;
  type: SupportCaseType;
  category: SupportCategory;
  status: SupportStatus;
  priority: SupportPriority;
  subject: string;
  serviceId?: number;
  serviceTitle?: string;
  reporterId: number;
  reporterName: string;
  assignedAdminId?: number;
  assignedAdminName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SupportMessage {
  id: number;
  authorId: number;
  authorName: string;
  admin: boolean;
  internalNote: boolean;
  message: string;
  createdAt: string;
}

export interface SupportHistory {
  id: number;
  eventType: SupportEventType;
  description: string;
  actorId: number;
  actorName: string;
  createdAt: string;
}

export interface SupportCaseDetail extends SupportCaseSummary {
  description: string;
  reportedUserId?: number;
  reportedUserName?: string;
  reportedUserAccountStatus?: AccountStatus;
  evidenceUrls: string[];
  resolution?: string;
  closedAt?: string;
  messages: SupportMessage[];
  history: SupportHistory[];
}

export interface SupportCasePage {
  content: SupportCaseSummary[];
  totalElements: number;
  totalPages: number;
  page: number;
  size: number;
  first: boolean;
  last: boolean;
}

export interface AdminMetrics {
  users: number;
  clients: number;
  workers: number;
  services: number;
  openCases: number;
  openDisputes: number;
  urgentCases: number;
  unassignedCases: number;
  createdLast24Hours: number;
}
