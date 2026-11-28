import { useQuery } from "@tanstack/react-query";
import { get } from "./api";
import { allServicosList, formatTipoServico, registerProfissaoLabels } from "../types/api";

/** Profissão da lista (as da plataforma e as criadas pelos profissionais). */
export interface Profissao {
  codigo: string;
  nome: string;
  personalizada: boolean;
}

export const profissoesQueryKey = ["profissoes"];

/** Lista padrão usada enquanto a API não responde (ou se ela falhar). */
const fallback: Profissao[] = allServicosList.map((codigo) => ({
  codigo,
  nome: formatTipoServico(codigo),
  personalizada: false,
}));

export async function listarProfissoes(): Promise<Profissao[]> {
  const lista = await get<Profissao[]>("/profissoes");
  // Atualiza os nomes usados por formatTipoServico e a categoria "Outras profissões".
  registerProfissaoLabels(lista);
  return lista;
}

export function useProfissoes() {
  const query = useQuery({
    queryKey: profissoesQueryKey,
    queryFn: listarProfissoes,
    staleTime: 5 * 60 * 1000,
  });
  return { ...query, profissoes: query.data ?? fallback };
}

/** "Montador de Móveis" -> "MONTADOR_DE_MOVEIS" (mesma regra da API). */
export function codigoProfissao(nome: string): string {
  return nome
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 60)
    .replace(/_+$/g, "");
}

/** Procura uma profissão da lista pelo código ou nome digitado. */
export function encontrarProfissao(lista: Profissao[], texto: string): Profissao | undefined {
  const codigo = codigoProfissao(texto);
  return lista.find((p) => p.codigo === texto || p.codigo === codigo);
}

/** Valida o nome de uma profissão nova; devolve a mensagem de erro ou null. */
export function validarNovaProfissao(nome: string): string | null {
  if (nome.length < 3 || nome.length > 60) return "O nome da profissão deve ter entre 3 e 60 letras.";
  if (!/^[\p{L}0-9 '()/&.-]+$/u.test(nome) || !/\p{L}/u.test(nome)) {
    return "Use só letras, números e espaços no nome da profissão.";
  }
  return null;
}
