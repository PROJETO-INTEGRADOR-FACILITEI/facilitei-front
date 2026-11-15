import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { Card } from "./Card";
import { Button } from "./Button";
import { Typography } from "./Typography";
import { getErrorMessage } from "../../lib/httpError";
import { formatTipoServico } from "../../types/api";
import { useProfissoes } from "../../lib/profissoes";
import type { ServicoOferecido, TipoServico } from "../../types/api";
import {
  atualizarServicoOferecido,
  criarServicoOferecido,
  formatPreco,
  listarServicosOferecidos,
  removerServicoOferecido,
  servicosOferecidosQueryKey,
  type ServicoOferecidoInput,
} from "../../lib/servicosOferecidos";

interface FormState {
  titulo: string;
  descricao: string;
  preco: string;
  tipoServico: TipoServico | "";
}

const emptyForm: FormState = { titulo: "", descricao: "", preco: "", tipoServico: "" };

const inputClass =
  "w-full rounded-xl border border-white/10 bg-dark-background/60 p-3 text-sm text-dark-text outline-none focus:border-primary";

/** O profissional cria os próprios serviços (nome, descrição e preço livres), além das categorias fixas. */
export function ServicosOferecidosManager({ trabalhadorId }: { trabalhadorId: string }) {
  const queryClient = useQueryClient();
  const { profissoes } = useProfissoes();
  const queryKey = servicosOferecidosQueryKey(trabalhadorId);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const { data: servicos = [], isLoading } = useQuery({
    queryKey,
    queryFn: () => listarServicosOferecidos(trabalhadorId),
  });

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setIsFormOpen(false);
  };

  const save = useMutation({
    mutationFn: () => {
      const preco = form.preco.trim() ? Number(form.preco.replace(",", ".")) : null;
      if (preco != null && (Number.isNaN(preco) || preco < 0)) {
        throw new Error("Informe um preço válido ou deixe em branco para “a combinar”.");
      }
      const input: ServicoOferecidoInput = {
        titulo: form.titulo.trim(),
        descricao: form.descricao.trim(),
        preco,
        tipoServico: form.tipoServico || null,
      };
      return editingId ? atualizarServicoOferecido(editingId, input) : criarServicoOferecido(input);
    },
    onSuccess: () => {
      toast.success(editingId ? "Serviço atualizado." : "Serviço criado! Ele já aparece no seu perfil.");
      resetForm();
      queryClient.invalidateQueries({ queryKey });
    },
    onError: (error) =>
      toast.error(
        error instanceof Error && !("isAxiosError" in error)
          ? error.message
          : getErrorMessage(error, "Não foi possível salvar o serviço."),
      ),
  });

  const remove = useMutation({
    mutationFn: (id: string) => removerServicoOferecido(id),
    onSuccess: () => {
      toast.success("Serviço removido.");
      queryClient.invalidateQueries({ queryKey });
    },
    onError: (error) => toast.error(getErrorMessage(error, "Não foi possível remover.")),
  });

  const startEdit = (servico: ServicoOferecido) => {
    setEditingId(String(servico.id));
    setForm({
      titulo: servico.titulo,
      descricao: servico.descricao,
      preco: servico.preco == null ? "" : String(servico.preco),
      tipoServico: servico.tipoServico ?? "",
    });
    setIsFormOpen(true);
  };

  return (
    <Card className="space-y-5 p-4 sm:p-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Typography as="h2" className="!text-xl">
            Meus serviços
          </Typography>
          <p className="mt-1 text-sm text-dark-subtle">
            Crie serviços do seu jeito, com nome, descrição e preço. O cliente escolhe um deles ao fazer o pedido.
          </p>
        </div>
        {!isFormOpen && (
          <Button type="button" size="sm" variant="secondary" onClick={() => setIsFormOpen(true)}>
            + Novo serviço
          </Button>
        )}
      </div>

      {isFormOpen && (
        <div className="space-y-3 rounded-xl border border-primary/20 bg-dark-background/40 p-4">
          <input
            className={inputClass}
            placeholder="Nome do serviço (ex.: Instalação de chuveiro elétrico)"
            maxLength={100}
            value={form.titulo}
            onChange={(e) => setForm((f) => ({ ...f, titulo: e.target.value }))}
          />
          <textarea
            className={inputClass}
            rows={3}
            maxLength={500}
            placeholder="O que está incluso, tempo médio, materiais..."
            value={form.descricao}
            onChange={(e) => setForm((f) => ({ ...f, descricao: e.target.value }))}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              className={inputClass}
              inputMode="decimal"
              placeholder="Preço em R$ (vazio = a combinar)"
              value={form.preco}
              onChange={(e) => setForm((f) => ({ ...f, preco: e.target.value }))}
            />
            <select
              className={inputClass}
              value={form.tipoServico}
              onChange={(e) => setForm((f) => ({ ...f, tipoServico: e.target.value as TipoServico | "" }))}
              aria-label="Categoria do serviço"
            >
              <option value="">Categoria (opcional)</option>
              {profissoes.map((p) => (
                <option key={p.codigo} value={p.codigo}>
                  {p.nome}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" size="sm" variant="outline" onClick={resetForm}>
              Cancelar
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={!form.titulo.trim() || !form.descricao.trim() || save.isPending}
              onClick={() => save.mutate()}
            >
              {save.isPending ? "Salvando..." : editingId ? "Salvar alterações" : "Criar serviço"}
            </Button>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="h-20 animate-pulse rounded-xl bg-dark-background/40" />
      ) : servicos.length === 0 ? (
        <p className="rounded-xl border-2 border-dashed border-white/10 py-6 text-center text-sm text-dark-subtle">
          Você ainda não criou serviços próprios. Os clientes continuam podendo pedir pelas suas habilidades.
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {servicos.map((servico) => (
            <li key={servico.id} className="rounded-xl border border-white/10 bg-dark-background/40 p-4">
              <div className="flex items-start justify-between gap-3">
                <p className="break-words font-bold text-white">{servico.titulo}</p>
                <span className="shrink-0 text-sm font-bold text-accent">{formatPreco(servico.preco)}</span>
              </div>
              {servico.tipoServico && (
                <p className="mt-1 text-xs uppercase tracking-wide text-primary">
                  {formatTipoServico(servico.tipoServico)}
                </p>
              )}
              {servico.descricao && servico.descricao !== servico.titulo && (
                <p className="mt-2 break-words text-sm text-dark-subtle">{servico.descricao}</p>
              )}
              <div className="mt-3 flex gap-4 text-xs font-semibold">
                <button type="button" className="text-dark-subtle hover:text-primary" onClick={() => startEdit(servico)}>
                  Editar
                </button>
                <button
                  type="button"
                  className="text-status-danger hover:underline"
                  disabled={remove.isPending}
                  onClick={() => {
                    if (window.confirm(`Remover “${servico.titulo}”?`)) remove.mutate(String(servico.id));
                  }}
                >
                  Remover
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
