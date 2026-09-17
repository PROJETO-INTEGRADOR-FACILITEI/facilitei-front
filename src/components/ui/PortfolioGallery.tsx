import type { PortfolioItem } from "../../types/api";

type PortfolioGalleryProps = {
  items: PortfolioItem[];
  isLoading?: boolean;
  isAvailable?: boolean;
};

export function PortfolioGallery({
  items,
  isLoading = false,
  isAvailable = true,
}: PortfolioGalleryProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="aspect-square animate-pulse rounded-xl bg-white/5"
          />
        ))}
      </div>
    );
  }

  if (!isAvailable) {
    return (
      <div className="rounded-xl border border-dashed border-white/10 p-8 text-center text-sm text-dark-subtle">
        O portfólio estará disponível assim que a API de fotos for publicada.
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-white/10 p-8 text-center text-sm text-dark-subtle">
        Este profissional ainda não adicionou trabalhos ao portfólio.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {items.map((item) => (
        <figure
          key={item.id}
          className="group relative aspect-square overflow-hidden rounded-xl border border-white/10 bg-dark-background"
        >
          <img
            src={item.url}
            alt={item.descricao || "Trabalho realizado pelo profissional"}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          {item.descricao && (
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-3 pt-8 text-xs text-white">
              {item.descricao}
            </figcaption>
          )}
        </figure>
      ))}
    </div>
  );
}
