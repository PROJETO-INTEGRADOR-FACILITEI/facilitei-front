import { useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { Button } from "./Button";
import { PortfolioGallery } from "./PortfolioGallery";
import {
  addPortfolioImages,
  createPortfolio,
  deletePortfolioImage,
  fetchPortfolio,
} from "../../lib/portfolio";
import { getErrorMessage } from "../../lib/httpError";

export function PortfolioManager({ trabalhadorId }: { trabalhadorId: string }) {
  const queryClient = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);

  const portfolioQuery = useQuery({
    queryKey: ["portfolio", trabalhadorId],
    queryFn: () => fetchPortfolio(trabalhadorId),
  });

  const addMutation = useMutation({
    mutationFn: async (files: File[]) => {
      const portfolioId = portfolioQuery.data?.portfolioId;
      return portfolioId
        ? addPortfolioImages(portfolioId, files)
        : createPortfolio(trabalhadorId, files);
    },
    onSuccess: (portfolio) => {
      if (inputRef.current) inputRef.current.value = "";
      queryClient.setQueryData(["portfolio", trabalhadorId], portfolio);
      toast.success("Fotos adicionadas ao portfólio.");
    },
    onError: (error) =>
      toast.error(getErrorMessage(error, "Não foi possível adicionar as fotos.")),
  });

  const deleteMutation = useMutation({
    mutationFn: ({ portfolioId, imageId }: { portfolioId: string; imageId: string }) =>
      deletePortfolioImage(portfolioId, imageId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["portfolio", trabalhadorId] });
      toast.success("Foto removida do portfólio e do Cloudinary.");
    },
    onError: (error) =>
      toast.error(getErrorMessage(error, "Não foi possível remover a foto.")),
  });

  const handleFiles = (selectedFiles?: FileList | null) => {
    const files = Array.from(selectedFiles || []);
    if (files.length === 0) return;

    if (files.some((file) => !file.type.startsWith("image/"))) {
      toast.error("Selecione apenas arquivos de imagem.");
      return;
    }
    if (files.some((file) => file.size > 10 * 1024 * 1024)) {
      toast.error("Cada imagem deve ter no máximo 10MB.");
      return;
    }

    addMutation.mutate(files);
  };

  const result = portfolioQuery.data;
  const unavailable = result?.available === false;

  return (
    <div className="space-y-5">
      {portfolioQuery.isError && (
        <div className="rounded-xl border border-status-danger/30 bg-status-danger/10 p-4 text-sm text-status-danger">
          Não foi possível carregar o portfólio. Tente novamente.
        </div>
      )}

      {unavailable && (
        <div className="rounded-xl border border-status-pending/30 bg-status-pending/10 p-4 text-sm text-status-pending">
          A API de portfólio não está disponível neste ambiente.
        </div>
      )}

      <PortfolioGallery
        items={result?.items || []}
        isLoading={portfolioQuery.isLoading}
        isAvailable={!unavailable && !portfolioQuery.isError}
      />

      {!unavailable && !portfolioQuery.isError && (
        <div>
          <input
            ref={inputRef}
            id="portfolio-upload"
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(event) => handleFiles(event.target.files)}
          />
          <Button
            type="button"
            variant="outline"
            className="w-full sm:w-auto"
            disabled={addMutation.isPending}
            onClick={() => inputRef.current?.click()}
          >
            {addMutation.isPending ? "Enviando ao Cloudinary..." : "Adicionar fotos"}
          </Button>
          <p className="mt-2 text-xs text-dark-subtle">
            Você pode selecionar várias imagens de até 10MB cada.
          </p>
        </div>
      )}

      {result?.portfolioId && result.items.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {result.items.map((item, index) => (
            <Button
              key={item.id}
              type="button"
              size="sm"
              variant="danger"
              disabled={deleteMutation.isPending}
              onClick={() =>
                deleteMutation.mutate({
                  portfolioId: result.portfolioId!,
                  imageId: item.id,
                })
              }
            >
              Remover foto {index + 1}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
