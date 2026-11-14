import { useState } from "react";
import { StarIcon } from "./Icons";
import type { ClienteResumo } from "../../types/api";

/**
 * Reputação do cliente no pedido: o profissional vê a nota que o cliente recebeu
 * de outros profissionais antes de decidir se aceita.
 */
export function ClienteReputacao({ cliente }: { cliente?: ClienteResumo }) {
  const [showReviews, setShowReviews] = useState(false);
  if (!cliente) return null;

  const total = cliente.quantidadeAvaliacoes ?? 0;
  const concluidos = cliente.servicosConcluidos ?? 0;
  const reviews = cliente.avaliacoesRecentes ?? [];

  return (
    <div className="mt-2 space-y-2">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        {total > 0 && cliente.notaCliente != null ? (
          <span
            className="flex items-center gap-1 font-bold text-accent"
            aria-label={`Nota do cliente: ${cliente.notaCliente.toFixed(1)} de 5, ${total} avaliações`}
          >
            <StarIcon className="h-4 w-4" />
            {cliente.notaCliente.toFixed(1)}
            <span className="font-normal text-dark-subtle">
              ({total} {total === 1 ? "avaliação" : "avaliações"})
            </span>
          </span>
        ) : (
          <span className="rounded-full border border-white/10 px-2 py-0.5 text-xs text-dark-subtle">
            Cliente novo · sem avaliações
          </span>
        )}
        <span className="text-xs text-dark-subtle">
          {concluidos} {concluidos === 1 ? "serviço concluído" : "serviços concluídos"}
        </span>
        {reviews.length > 0 && (
          <button
            type="button"
            onClick={() => setShowReviews((v) => !v)}
            className="text-xs font-semibold text-primary hover:underline"
            aria-expanded={showReviews}
          >
            {showReviews ? "Ocultar comentários" : "Ver comentários"}
          </button>
        )}
      </div>
      {showReviews && (
        <ul className="space-y-2">
          {reviews.map((review, index) => (
            <li key={index} className="rounded-lg bg-dark-background/40 p-2 text-xs">
              <p className="flex items-center gap-1 font-semibold text-white">
                <StarIcon className="h-3 w-3 text-accent" />
                {review.nota}/5
                {review.autorNome && <span className="font-normal text-dark-subtle">· {review.autorNome}</span>}
              </p>
              {review.comentario && (
                <p className="mt-1 break-words text-dark-subtle">“{review.comentario}”</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
