import { del, ensureCsrfToken, get, post, put } from "./api";
import type { ServicoOferecido, TipoServico } from "../types/api";

export interface ServicoOferecidoInput {
  titulo: string;
  descricao: string;
  preco?: number | null;
  tipoServico?: TipoServico | null;
}

export const servicosOferecidosQueryKey = (trabalhadorId: string) => [
  "servicosOferecidos",
  String(trabalhadorId),
];

export const listarServicosOferecidos = (trabalhadorId: string) =>
  get<ServicoOferecido[]>(`/servicos-oferecidos/trabalhador/${trabalhadorId}`);

export const criarServicoOferecido = async (input: ServicoOferecidoInput) => {
  await ensureCsrfToken();
  return post<ServicoOferecido>("/servicos-oferecidos", input);
};

export const atualizarServicoOferecido = async (id: string, input: ServicoOferecidoInput) => {
  await ensureCsrfToken();
  return put<ServicoOferecido>(`/servicos-oferecidos/${id}`, input);
};

export const removerServicoOferecido = async (id: string) => {
  await ensureCsrfToken();
  return del<void>(`/servicos-oferecidos/${id}`);
};

export const formatPreco = (preco?: number | null) =>
  preco == null
    ? "A combinar"
    : Number(preco).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
