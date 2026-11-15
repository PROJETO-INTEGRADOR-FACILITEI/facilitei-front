import { useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import { formatTipoServico } from "../../types/api";
import {
  encontrarProfissao,
  useProfissoes,
  validarNovaProfissao,
} from "../../lib/profissoes";

interface Props {
  /** Códigos das profissões escolhidas (ou nomes de profissões novas, ainda não salvas). */
  value: string[];
  onChange: (value: string[]) => void;
  max?: number;
}

const normalizar = (texto: string) =>
  texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

/**
 * Lista de profissões com busca. Se o profissional não encontra a dele,
 * cria uma nova: ela é salva junto com o perfil e entra na lista para todos.
 */
export function ProfissoesPicker({ value, onChange, max = 30 }: Props) {
  const { profissoes } = useProfissoes();
  const [busca, setBusca] = useState("");

  const filtradas = useMemo(() => {
    const termo = normalizar(busca);
    if (!termo) return profissoes;
    return profissoes.filter((p) => normalizar(p.nome).includes(termo));
  }, [busca, profissoes]);

  // Profissões novas digitadas aqui (ainda não existem na lista da API).
  const novas = value.filter((v) => !profissoes.some((p) => p.codigo === v));
  const textoBusca = busca.trim().replace(/\s+/g, " ");
  const existente = textoBusca ? encontrarProfissao(profissoes, textoBusca) : undefined;
  const jaNova = novas.some((n) => normalizar(n) === normalizar(textoBusca));
  const podeCriar = textoBusca.length > 0 && !existente && !jaNova;

  const toggle = (codigo: string) => {
    if (value.includes(codigo)) {
      onChange(value.filter((v) => v !== codigo));
      return;
    }
    if (value.length >= max) {
      toast.error(`Escolha no máximo ${max} profissões.`);
      return;
    }
    onChange([...value, codigo]);
  };

  const criar = () => {
    if (existente) {
      if (!value.includes(existente.codigo)) toggle(existente.codigo);
      setBusca("");
      return;
    }
    const erro = validarNovaProfissao(textoBusca);
    if (erro) {
      toast.error(erro);
      return;
    }
    const nome = textoBusca.charAt(0).toUpperCase() + textoBusca.slice(1);
    if (value.length >= max) {
      toast.error(`Escolha no máximo ${max} profissões.`);
      return;
    }
    onChange([...value, nome]);
    setBusca("");
  };

  return (
    <div className="space-y-3">
      <div>
        <input
          className="w-full rounded-xl border border-white/10 bg-dark-background/60 px-4 py-3 text-sm text-dark-text outline-none focus:border-primary"
          placeholder="Buscar profissão (ex.: pintor, montador de móveis)"
          maxLength={60}
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (textoBusca) criar();
            }
          }}
          aria-label="Buscar ou criar profissão"
        />
      </div>

      {podeCriar && filtradas.length === 0 && (
        <button
          type="button"
          onClick={criar}
          className="w-full rounded-xl border border-dashed border-accent/60 bg-accent/10 px-4 py-3 text-left text-sm font-bold text-white transition hover:bg-accent/20"
        >
          + Criar a profissão “{textoBusca}”
          <span className="block text-xs font-normal text-dark-subtle">
            Não está na lista? Ela será adicionada para todos os profissionais.
          </span>
        </button>
      )}

      {novas.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Profissões novas">
          {novas.map((nome) => (
            <li
              key={nome}
              className="flex max-w-full items-center gap-2 rounded-full border border-accent/40 bg-accent/10 py-1.5 pl-3 pr-1.5 text-xs font-bold text-white"
            >
              <span className="break-words">{nome}</span>
              <span className="rounded-full bg-accent/30 px-2 py-0.5 text-[10px] uppercase">nova</span>
              <button
                type="button"
                onClick={() => onChange(value.filter((v) => v !== nome))}
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm text-dark-subtle hover:bg-white/10 hover:text-status-danger"
                aria-label={`Remover ${nome}`}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="grid max-h-80 grid-cols-1 gap-2 overflow-y-auto rounded-xl border border-white/5 bg-dark-background/30 p-2 sm:grid-cols-2">
        {filtradas.map((p) => {
          const ativo = value.includes(p.codigo);
          return (
            <button
              key={p.codigo}
              type="button"
              onClick={() => toggle(p.codigo)}
              aria-pressed={ativo}
              className={`rounded-lg border p-3 text-xs font-bold uppercase transition-all ${
                ativo
                  ? "border-accent bg-accent text-on-accent shadow-glow-accent"
                  : "border-white/10 bg-transparent text-dark-subtle hover:bg-white/5"
              }`}
            >
              {p.nome || formatTipoServico(p.codigo)}
            </button>
          );
        })}
        {filtradas.length === 0 && (
          <p className="p-3 text-sm text-dark-subtle sm:col-span-2">
            Nenhuma profissão com esse nome. Use o botão acima para criar.
          </p>
        )}
      </div>

      {podeCriar && filtradas.length > 0 && (
        <button
          type="button"
          onClick={criar}
          className="text-sm font-semibold text-primary hover:underline"
        >
          Não é nenhuma dessas? + Criar “{textoBusca}”
        </button>
      )}
    </div>
  );
}
