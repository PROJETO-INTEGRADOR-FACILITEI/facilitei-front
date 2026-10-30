import { useQuery } from "@tanstack/react-query";
import ReactMarkdown from "react-markdown";
import { Link } from "react-router-dom";
import { loadLegalDocument } from "./legalApi";
import type { LegalDocumentSlug } from "./legalTypes";

interface LegalDocumentPageProps {
  slug: LegalDocumentSlug;
  eyebrow: string;
}

const formatDate = (value: string) => {
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("pt-BR", { dateStyle: "long" }).format(date);
};

export function LegalDocumentPage({ slug, eyebrow }: LegalDocumentPageProps) {
  const query = useQuery({
    queryKey: ["legal-document", slug],
    queryFn: () => loadLegalDocument(slug),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });

  if (query.isPending) {
    return (
      <section className="mx-auto grid min-h-[52dvh] max-w-5xl place-items-center" aria-live="polite">
        <div className="w-full rounded-[2rem] border border-primary/10 bg-dark-surface p-7 shadow-soft sm:p-10">
          <div className="h-3 w-32 animate-pulse rounded-full bg-primary/15" />
          <div className="mt-6 h-10 w-3/4 animate-pulse rounded-2xl bg-primary/10" />
          <div className="mt-10 space-y-3">
            {[92, 100, 84, 96, 70].map((width) => (
              <div key={width} className="h-3 animate-pulse rounded-full bg-dark-text/10" style={{ width: `${width}%` }} />
            ))}
          </div>
          <p className="mt-8 text-sm font-semibold text-dark-subtle">Carregando documento oficial...</p>
        </div>
      </section>
    );
  }

  if (query.isError || !query.data) {
    return (
      <section className="mx-auto grid min-h-[52dvh] max-w-3xl place-items-center" role="alert">
        <div className="w-full rounded-[2rem] border border-status-danger/20 bg-dark-surface p-7 text-center shadow-soft sm:p-12">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-status-danger/10 text-xl font-black text-status-danger" aria-hidden="true">!</span>
          <h1 className="mt-5 font-display text-2xl font-bold text-dark-text sm:text-3xl">Documento indisponível</h1>
          <p className="mx-auto mt-3 max-w-lg leading-7 text-dark-subtle">
            Não conseguimos carregar a versão oficial. Evitamos mostrar uma cópia antiga para não confundir você.
          </p>
          <button
            type="button"
            onClick={() => query.refetch()}
            className="mt-7 min-h-11 rounded-full bg-primary px-6 py-3 text-sm font-bold text-white shadow-glow-primary transition hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            Tentar novamente
          </button>
        </div>
      </section>
    );
  }

  const document = query.data;

  return (
    <article className="legal-print mx-auto max-w-6xl">
      <nav className="mb-5 text-sm text-dark-subtle print:hidden" aria-label="Navegação estrutural">
        <Link to="/" className="rounded-sm font-semibold hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">Início</Link>
        <span className="mx-2" aria-hidden="true">/</span>
        <span aria-current="page">{document.title}</span>
      </nav>

      <header className="relative overflow-hidden rounded-[2rem] bg-primary px-6 py-9 text-[#F5F1E8] shadow-soft sm:px-10 sm:py-12 lg:px-14">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border-[34px] border-[#C7F36B]/10" aria-hidden="true" />
        <div className="relative max-w-3xl">
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#C7F36B]">{eyebrow}</p>
          <h1 className="mt-4 balance font-display text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">{document.title}</h1>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-[#F5F1E8]/75 sm:text-base">
            Leia com calma. Esta é a versão publicada pelo Facilitei e vinculada ao seu aceite quando aplicável.
          </p>
        </div>
      </header>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_17rem] lg:items-start">
        <section className="min-w-0 rounded-[2rem] border border-primary/10 bg-dark-surface px-5 py-8 shadow-soft sm:px-9 sm:py-10 lg:px-12" aria-label="Conteúdo do documento">
          <ReactMarkdown
            components={{
              h1: ({ children }) => <h2 className="mb-5 font-display text-2xl font-bold text-dark-text sm:text-3xl">{children}</h2>,
              h2: ({ children }) => <h2 className="mb-3 mt-10 scroll-mt-28 font-display text-xl font-bold text-dark-text sm:text-2xl">{children}</h2>,
              h3: ({ children }) => <h3 className="mb-2 mt-7 font-display text-lg font-bold text-dark-text">{children}</h3>,
              p: ({ children }) => <p className="my-4 break-words text-[0.96rem] leading-8 text-dark-subtle [overflow-wrap:anywhere]">{children}</p>,
              ul: ({ children }) => <ul className="my-4 list-disc space-y-2 pl-6 text-dark-subtle marker:text-accent">{children}</ul>,
              ol: ({ children }) => <ol className="my-4 list-decimal space-y-2 pl-6 text-dark-subtle marker:font-bold marker:text-primary">{children}</ol>,
              li: ({ children }) => <li className="break-words pl-1 leading-7 [overflow-wrap:anywhere]">{children}</li>,
              strong: ({ children }) => <strong className="font-extrabold text-dark-text">{children}</strong>,
              a: ({ children, href }) => <a href={href} className="break-all font-bold text-primary underline decoration-accent decoration-2 underline-offset-4 hover:text-primary-hover">{children}</a>,
              hr: () => <hr className="my-9 border-primary/10" />,
              blockquote: ({ children }) => <blockquote className="my-6 rounded-r-2xl border-l-4 border-accent bg-accent/10 px-5 py-2 text-dark-text">{children}</blockquote>,
            }}
          >
            {document.markdown}
          </ReactMarkdown>
        </section>

        <aside className="rounded-[1.75rem] border border-primary/10 bg-dark-surface p-5 shadow-soft lg:sticky lg:top-28 print:border print:shadow-none" aria-label="Informações da versão">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">Documento oficial</p>
          <dl className="mt-5 space-y-5 text-sm">
            <div>
              <dt className="font-semibold text-dark-subtle">Versão</dt>
              <dd className="mt-1 font-display text-lg font-bold text-dark-text">{document.version}</dd>
            </div>
            <div>
              <dt className="font-semibold text-dark-subtle">Vigente desde</dt>
              <dd className="mt-1 leading-6 text-dark-text">{formatDate(document.effectiveDate)}</dd>
            </div>
            <div>
              <dt className="font-semibold text-dark-subtle">Integridade</dt>
              <dd className="mt-1 break-all font-mono text-[0.68rem] leading-5 text-dark-subtle">{document.sha256}</dd>
            </div>
          </dl>
          <button
            type="button"
            onClick={() => window.print()}
            className="mt-6 min-h-11 w-full rounded-full border border-primary/20 px-4 py-3 text-sm font-bold text-primary transition hover:bg-primary hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary print:hidden"
          >
            Imprimir ou salvar em PDF
          </button>
          <a
            href="mailto:contato@facilitei.online"
            className="mt-3 flex min-h-11 items-center justify-center rounded-full px-4 py-3 text-center text-sm font-bold text-dark-subtle transition hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary print:hidden"
          >
            Tirar uma dúvida
          </a>
        </aside>
      </div>
    </article>
  );
}
