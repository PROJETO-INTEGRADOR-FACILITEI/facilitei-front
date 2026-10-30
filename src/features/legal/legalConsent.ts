import type { LegalAcceptancePayload } from "./legalAcceptanceApi";
import type { LegalConfig, LegalDocumentType } from "./legalTypes";

export interface LegalConsentState {
  termsAccepted: boolean;
  privacyAccepted: boolean;
  adultConfirmed: boolean;
}

type ConsentFailure = {
  ok: false;
  reason: "REQUIRED_DOCUMENTS" | "ADULT_CONFIRMATION" | "STALE_DOCUMENT";
};

type ConsentSuccess = {
  ok: true;
  payload: LegalAcceptancePayload;
};

export type ConsentValidation = ConsentFailure | ConsentSuccess;

const requiredTypes: LegalDocumentType[] = ["TERMS", "PRIVACY"];

export const validateLegalAcceptancePayload = (
  config: LegalConfig,
  payload: LegalAcceptancePayload,
): ConsentValidation => {
  if (!payload.adultConfirmed) return { ok: false, reason: "ADULT_CONFIRMATION" };

  for (const type of requiredTypes) {
    const accepted = payload.documents.find((document) => document.type === type);
    const current = config.documents[type];
    if (!accepted) return { ok: false, reason: "REQUIRED_DOCUMENTS" };
    if (accepted.version !== current.version || accepted.sha256 !== current.sha256) {
      return { ok: false, reason: "STALE_DOCUMENT" };
    }
  }

  return { ok: true, payload };
};

export const createLegalAcceptancePayload = (
  config: LegalConfig,
  state: LegalConsentState,
): ConsentValidation => {
  if (!state.termsAccepted || !state.privacyAccepted) {
    return { ok: false, reason: "REQUIRED_DOCUMENTS" };
  }
  if (!state.adultConfirmed) return { ok: false, reason: "ADULT_CONFIRMATION" };

  return validateLegalAcceptancePayload(config, {
    adultConfirmed: true,
    documents: requiredTypes.map((type) => ({
      type,
      version: config.documents[type].version,
      sha256: config.documents[type].sha256,
    })),
  });
};
