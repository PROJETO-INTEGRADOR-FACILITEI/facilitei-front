import axios from "axios";
import type { PortfolioItem } from "../types/api";
import { del, get, post } from "./api";

export type PortfolioResult = {
  available: boolean;
  items: PortfolioItem[];
};

const normalizePortfolio = (
  data: unknown,
  trabalhadorId: string,
): PortfolioItem[] => {
  if (!Array.isArray(data)) return [];

  return data.flatMap((item, index) => {
    if (typeof item === "string") {
      return [{ id: `${index}-${item}`, trabalhadorId, url: item }];
    }
    if (!item || typeof item !== "object") return [];

    const raw = item as Record<string, unknown>;
    const url = raw.url || raw.imagemUrl || raw.fotoUrl;
    if (typeof url !== "string") return [];

    return [
      {
        id: String(raw.id ?? `${index}-${url}`),
        trabalhadorId: String(raw.trabalhadorId ?? trabalhadorId),
        url,
        descricao:
          typeof raw.descricao === "string" ? raw.descricao : undefined,
      },
    ];
  });
};

export async function fetchPortfolio(
  trabalhadorId: string,
): Promise<PortfolioResult> {
  try {
    const data = await get<unknown>(`/portfolio/trabalhador/${trabalhadorId}`);
    return { available: true, items: normalizePortfolio(data, trabalhadorId) };
  } catch (error) {
    if (
      axios.isAxiosError(error) &&
      [404, 405, 500].includes(error.response?.status || 0)
    ) {
      return { available: false, items: [] };
    }
    throw error;
  }
}

export const createPortfolioItem = (
  trabalhadorId: string,
  url: string,
  descricao?: string,
) =>
  post<PortfolioItem>("/portfolio", {
    trabalhadorId,
    url,
    descricao: descricao?.trim() || undefined,
  });

export const deletePortfolioItem = (id: string) =>
  del<void>(`/portfolio/${id}`);
