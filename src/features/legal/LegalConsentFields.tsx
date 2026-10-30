import { useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { loadLegalConfig } from "./legalApi";
import type { LegalAcceptancePayload } from "./legalAcceptanceApi";
import {
  createLegalAcceptancePayload,
  type LegalConsentState,
} from "./legalConsent";

interface LegalConsentFieldsProps {
  idPrefix: string;
  value: LegalConsentState;
  onChange: (value: LegalConsentState) => void;
  onPayloadChange: (payload: LegalAcceptancePayload | null) => void;
}

const Checkbox = ({
  id,
  checked,
  onChange,
  children,
}: {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: React.ReactNode;
}) => (
  <label htmlFor={id} className="flex cursor-pointer items-start gap-3 rounded-2xl border border-primary/10 bg-dark-background/35 p-3.5 text-sm leading-6 text-dark-subtle transition hover:border-primary/25">
    <input
      id={id}
      type="checkbox"
      checked={checked}
      onChange={(event) => onChange(event.target.checked)}
      className="mt-0.5 h-5 w-5 shrink-0 accent-[rgb(var(--color-primary))] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    />
    <span>{children}</span>
  </label>
);

export function LegalConsentFields({
  idPrefix,
  value,
  onChange,
  onPayloadChange,
}: LegalConsentFieldsProps) {
  const configQuery = useQuery({
    queryKey: ["legal-config"],
    queryFn: loadLegalConfig,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });

  const result = useMemo(() => {
    if (!configQuery.data) return null;
    return createLegalAcceptancePayload(configQuery.data, value);
  }, [configQuery.data, value]);

  useEffect(() => {
    onPayloadChange(result?.ok ? result.payload : null);
  }, [onPayloadChange, result]);

  const update = (field: keyof LegalConsentState, checked: boolean) =>
    onChange({ ...value, [field]: checked });

  if (configQuery.isPending) {
    return (
      <div className="rounded-2xl border border-primary/10 bg-primary/5 p-4" role="status" aria-live="polite">
        <div className="flex items-center gap-3 text-sm font-semibold text-dark-subtle">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
          Carregando documentos para o seu aceite...
        </div>
      </div>
    );
  }

  if (configQuery.isError || !configQuery.data) {
    return (
      <div className="rounded-2xl border border-status-danger/20 bg-status-danger/5 p-4" role="alert">
        <p className="text-sm font-bold text-dark-text">Não foi possível validar os documentos.</p>
        <p className="mt-1 text-sm leading-6 text-dark-subtle">O cadastro fica pausado para não registrar um aceite incorreto.</p>
        <button
          type="button"
          onClick={() => configQuery.refetch()}
          className="mt-3 min-h-11 rounded-full border border-primary/20 px-4 py-2 text-sm font-bold text-primary hover:bg-primary hover:text-white"
        >
          Tentar novamente
        </button>
      </div>
    );
  }

  return (
    <fieldset className="space-y-3">
      <legend className="mb-3 font-display text-sm font-bold text-dark-text">Confirmações legais</legend>
      <Checkbox id={`${idPrefix}-terms`} checked={value.termsAccepted} onChange={(checked) => update("termsAccepted", checked)}>
        Li e aceito os <Link to="/termos" target="_blank" rel="noreferrer" className="font-bold text-primary underline decoration-accent decoration-2 underline-offset-4">Termos de Uso</Link> (versão {configQuery.data.documents.TERMS.version}).
      </Checkbox>
      <Checkbox id={`${idPrefix}-privacy`} checked={value.privacyAccepted} onChange={(checked) => update("privacyAccepted", checked)}>
        Li e aceito a <Link to="/privacidade" target="_blank" rel="noreferrer" className="font-bold text-primary underline decoration-accent decoration-2 underline-offset-4">Política de Privacidade</Link> (versão {configQuery.data.documents.PRIVACY.version}).
      </Checkbox>
      <Checkbox id={`${idPrefix}-adult`} checked={value.adultConfirmed} onChange={(checked) => update("adultConfirmed", checked)}>
        Confirmo que tenho 18 anos ou mais.
      </Checkbox>
      <p className="px-1 text-xs leading-5 text-dark-subtle">As opções não vêm marcadas. Seu aceite fica vinculado exatamente às versões acima.</p>
    </fieldset>
  );
}
