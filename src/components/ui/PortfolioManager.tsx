import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { Button } from "./Button";
import { Input } from "./Input";
import { PortfolioGallery } from "./PortfolioGallery";
import { uploadFile } from "../../lib/api";
import {
  createPortfolioItem,
  deletePortfolioItem,
  fetchPortfolio,
} from "../../lib/portfolio";

export function PortfolioManager({ trabalhadorId }: { trabalhadorId: string }) {
  const queryClient = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);
  const [descricao, setDescricao] = useState("");

  const portfolioQuery = useQuery({
    queryKey: ["portfolio", trabalhadorId],
    queryFn: () => fetchPortfolio(trabalhadorId),
  });

  const addMutation = useMutation({
    mutationFn: async (file: File) => {
      const url = await uploadFile(file);
      return createPortfolioItem(trabalhadorId, url, descricao);
    },
    onSuccess: () => {
      setDescricao("");
      if (inputRef.current) inputRef.current.value = "";
      queryClient.invalidateQueries({ queryKey: ["portfolio", trabalhadorId] });
      toast.success("Foto adicionada ao portfólio.");
    },
    onError: () => toast.error("Não foi possível adicionar a foto."),
  });

  const deleteMutation = useMutation({
    mutationFn: deletePortfolioItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["portfolio", trabalhadorId] });
      toast.success("Foto removida do portfólio.");
    },
    onError: () => toast.error("Não foi possível remover a foto."),
  });

  const handleFile = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Selecione uma imagem válida.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("A imagem deve ter no máximo 5MB.");
      return;
    }
    addMutation.mutate(file);
  };

  const result = portfolioQuery.data;
  const unavailable = result?.available === false;

  return (
    <div className="space-y-5">
      {unavailable && (
        <div className="rounded-xl border border-status-pending/30 bg-status-pending/10 p-4 text-sm text-status-pending">
          A interface está pronta, mas o envio ficará habilitado quando a API de
          portfólio estiver disponível.
        </div>
      )}

      <PortfolioGallery
        items={result?.items || []}
        isLoading={portfolioQuery.isLoading}
        isAvailable={!unavailable}
      />

      {!unavailable && (
        <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
          <Input
            label="Descrição da foto (opcional)"
            name="portfolioDescricao"
            value={descricao}
            maxLength={120}
            onChange={(event) => setDescricao(event.target.value)}
          />
          <div>
            <input
              ref={inputRef}
              id="portfolio-upload"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => handleFile(event.target.files?.[0])}
            />
            <Button
              type="button"
              variant="outline"
              className="w-full sm:w-auto"
              disabled={addMutation.isPending}
              onClick={() => inputRef.current?.click()}
            >
              {addMutation.isPending ? "Enviando..." : "Adicionar foto"}
            </Button>
          </div>
        </div>
      )}

      {result?.available && result.items.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {result.items.map((item, index) => (
            <Button
              key={item.id}
              type="button"
              size="sm"
              variant="danger"
              disabled={deleteMutation.isPending}
              onClick={() => deleteMutation.mutate(item.id)}
            >
              Remover foto {index + 1}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
