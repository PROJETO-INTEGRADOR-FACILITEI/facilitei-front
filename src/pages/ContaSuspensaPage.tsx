import { Link } from "react-router-dom";
import { Card } from "../components/ui/Card";
import { Typography } from "../components/ui/Typography";
import { Button } from "../components/ui/Button";
import { clearSuspension, readSuspension } from "../lib/accountSuspension";

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

/** Mostra ao cliente/profissional a punição aplicada pela administração. */
export function ContaSuspensaPage() {
  const info = readSuspension();
  const deleted = info?.deleted;

  return (
    <div className="mx-auto max-w-xl py-10">
      <Card className="space-y-5 border-status-danger/40 p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-status-danger">
          {deleted ? "Conta excluída" : "Conta suspensa"}
        </p>
        <Typography as="h1" className="!text-2xl">
          {deleted
            ? "Esta conta foi excluída pela administração"
            : "Seu acesso está temporariamente bloqueado"}
        </Typography>

        <dl className="space-y-3 rounded-xl border border-white/10 bg-dark-background/40 p-4 text-sm">
          {!deleted && (
            <div>
              <dt className="text-dark-subtle">Duração da punição</dt>
              <dd className="font-semibold text-white">
                {info?.until
                  ? `Até ${formatDate(info.until)}`
                  : info
                    ? "Por tempo indeterminado"
                    : "Não informada"}
              </dd>
            </div>
          )}
          <div>
            <dt className="text-dark-subtle">Motivo</dt>
            <dd className="whitespace-pre-line break-words font-semibold text-white">
              {info?.reason || "Não informado."}
            </dd>
          </div>
        </dl>

        <p className="text-sm text-dark-subtle">
          {deleted
            ? "Se você acredita que houve um engano, entre em contato com o suporte pelo e-mail informado na mensagem que enviamos."
            : info?.until
              ? "Quando o prazo terminar, sua conta é reativada automaticamente e você pode entrar normalmente."
              : "Se você acredita que houve um engano, responda o e-mail que enviamos para pedir uma revisão."}
        </p>

        <Link to="/login" onClick={() => clearSuspension()}>
          <Button variant="outline" className="w-full">
            Voltar para o login
          </Button>
        </Link>
      </Card>
    </div>
  );
}
