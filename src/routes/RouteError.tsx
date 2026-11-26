import { Link, useRouteError, isRouteErrorResponse } from "react-router-dom";

/** Tela mostrada quando uma página quebra, no lugar do erro técnico do React Router. */
export function RouteError() {
  const error = useRouteError();
  const naoEncontrada = isRouteErrorResponse(error) && error.status === 404;
  if (!naoEncontrada) console.error("Erro na página:", error);

  return (
    <div className="mx-auto flex min-h-[60dvh] max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-extrabold text-dark-text">
        {naoEncontrada ? "Página não encontrada" : "Algo deu errado nesta página"}
      </h1>
      <p className="text-dark-subtle">
        {naoEncontrada
          ? "O endereço que você abriu não existe."
          : "Tente recarregar. Se continuar, fale com o suporte."}
      </p>
      <div className="flex gap-3">
        {!naoEncontrada && (
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-full bg-accent px-5 py-2 font-bold text-on-accent"
          >
            Recarregar
          </button>
        )}
        <Link to="/" className="rounded-full border border-primary/30 px-5 py-2 font-bold text-primary">
          Ir para o início
        </Link>
      </div>
    </div>
  );
}
