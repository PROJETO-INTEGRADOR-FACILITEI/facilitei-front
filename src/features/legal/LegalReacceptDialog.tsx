import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, ensureCsrfToken, refreshCsrfToken } from "../../lib/api";
import { useAuthStore } from "../../store/useAuthStore";
import { LegalConsentFields } from "./LegalConsentFields";
import {
  acceptLegalDocuments,
  loadLegalStatus,
  type LegalAcceptancePayload,
} from "./legalAcceptanceApi";
import type { LegalConsentState } from "./legalConsent";

const emptyConsent: LegalConsentState = {
  termsAccepted: false,
  privacyAccepted: false,
  adultConfirmed: false,
};

export function LegalReacceptDialog() {
  const navigate = useNavigate();
  const dialogRef = useRef<HTMLDivElement>(null);
  const [consent, setConsent] = useState(emptyConsent);
  const [payload, setPayload] = useState<LegalAcceptancePayload | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const {
    legalCheckState,
    setLegalStatus,
    setLegalCheckState,
    logout,
  } = useAuthStore();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const focusable = () => Array.from(dialog.querySelectorAll<HTMLElement>(
      'button:not([disabled]), a[href], input:not([disabled])',
    ));
    focusable()[0]?.focus();

    const trapFocus = (event: KeyboardEvent) => {
      if (event.key === "Escape") event.preventDefault();
      if (event.key !== "Tab") return;
      const elements = focusable();
      if (elements.length === 0) return;
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", trapFocus);
    return () => document.removeEventListener("keydown", trapFocus);
  }, [legalCheckState]);

  // Nunca fica preso em "Verificando seus aceites...": se ninguém iniciou a
  // verificação, o próprio aviso consulta o status.
  const autoCheckStarted = useRef(false);
  useEffect(() => {
    if (legalCheckState !== "loading" || autoCheckStarted.current) return;
    autoCheckStarted.current = true;
    loadLegalStatus()
      .then(setLegalStatus)
      .catch(() => setLegalCheckState("error"))
      .finally(() => {
        autoCheckStarted.current = false;
      });
  }, [legalCheckState, setLegalStatus, setLegalCheckState]);

  const retryStatus = async () => {
    setLegalCheckState("loading");
    setMessage(null);
    try {
      setLegalStatus(await loadLegalStatus());
    } catch {
      setLegalCheckState("error");
      setMessage("A validação ainda está indisponível. Tente novamente em instantes.");
    }
  };

  const submit = async () => {
    if (!payload) return;
    setIsSaving(true);
    setMessage(null);
    try {
      await ensureCsrfToken();
      setLegalStatus(await acceptLegalDocuments(payload));
    } catch {
      setMessage("Não foi possível registrar o aceite. Revise os documentos e tente novamente.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await ensureCsrfToken();
      await api.post("/auth/logout");
    } catch {
      // O encerramento local continua disponível se a API falhar.
    } finally {
      logout();
      await refreshCsrfToken().catch(() => undefined);
      navigate("/");
    }
  };

  return (
    <div className="safe-modal fixed inset-0 z-[100] grid overflow-y-auto bg-[#081713]/80 p-3 backdrop-blur-md sm:p-6" role="presentation">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="legal-reaccept-title"
        aria-describedby="legal-reaccept-description"
        className="m-auto w-full max-w-xl rounded-[2rem] border border-[#F5F1E8]/10 bg-dark-surface p-5 shadow-2xl sm:p-8"
      >
        <div className="flex items-start gap-4">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-accent font-display text-lg font-black text-on-accent" aria-hidden="true">F</span>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-accent">Transparência primeiro</p>
            <h1 id="legal-reaccept-title" className="mt-2 font-display text-2xl font-bold text-dark-text sm:text-3xl">Revise os documentos atuais</h1>
          </div>
        </div>
        <p id="legal-reaccept-description" className="mt-5 leading-7 text-dark-subtle">
          Atualizamos ou passamos a registrar formalmente os documentos do Facilitei. Confirme cada item para continuar usando ações da plataforma.
        </p>

        {legalCheckState === "loading" ? (
          <div className="mt-7 flex items-center gap-3 rounded-2xl bg-primary/5 p-4 text-sm font-semibold text-dark-subtle" role="status">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
            Verificando seus aceites...
          </div>
        ) : legalCheckState === "error" ? (
          <div className="mt-7 rounded-2xl border border-status-danger/20 bg-status-danger/5 p-4" role="alert">
            <p className="font-bold text-dark-text">Não conseguimos validar seus documentos.</p>
            <p className="mt-1 text-sm leading-6 text-dark-subtle">Nenhuma ação da sua conta foi alterada. Tente a consulta novamente.</p>
            <button type="button" onClick={retryStatus} className="mt-4 min-h-11 rounded-full bg-primary px-5 py-2 text-sm font-bold text-white hover:bg-primary-hover">Tentar novamente</button>
          </div>
        ) : (
          <div className="mt-7">
            <LegalConsentFields
              idPrefix="reaccept"
              value={consent}
              onChange={setConsent}
              onPayloadChange={setPayload}
            />
          </div>
        )}

        {message && <p className="mt-4 rounded-xl bg-status-danger/10 p-3 text-sm font-semibold text-status-danger" role="alert">{message}</p>}

        <div className="mt-7 flex flex-col-reverse gap-3 border-t border-primary/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <button type="button" onClick={handleLogout} className="min-h-11 rounded-full px-5 py-2 text-sm font-bold text-dark-subtle hover:bg-dark-background hover:text-dark-text">Sair da conta</button>
          {legalCheckState === "ready" && (
            <button
              type="button"
              onClick={submit}
              disabled={!payload || isSaving}
              className="min-h-11 rounded-full bg-accent px-6 py-3 text-sm font-extrabold text-on-accent shadow-glow-accent transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-45"
            >
              {isSaving ? "Registrando aceite..." : "Aceitar e continuar"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
