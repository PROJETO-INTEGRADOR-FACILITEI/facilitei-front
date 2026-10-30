import { describe, expect, it } from "vitest";
import type { LegalConfig } from "./legalTypes";
import {
  createLegalAcceptancePayload,
  validateLegalAcceptancePayload,
} from "./legalConsent";

const config: LegalConfig = {
  operatorType: "INDIVIDUAL",
  displayName: "Arthur Faria Estrela",
  legalName: null,
  taxId: null,
  businessAddress: null,
  contactEmail: "contato@facilitei.online",
  profileComplete: false,
  paymentsMode: "TEST",
  adultOnly: true,
  documents: {
    TERMS: { version: "1.0.0", effectiveDate: "2026-10-30", requiresReaccept: true, sha256: "a".repeat(64) },
    PRIVACY: { version: "1.0.0", effectiveDate: "2026-10-30", requiresReaccept: true, sha256: "b".repeat(64) },
    SUBSCRIPTION: { version: "1.0.0", effectiveDate: "2026-10-30", requiresReaccept: true, sha256: "c".repeat(64) },
  },
};

describe("consentimento jurídico", () => {
  it("recusa quando termos ou privacidade nao foram marcados separadamente", () => {
    expect(createLegalAcceptancePayload(config, {
      termsAccepted: true,
      privacyAccepted: false,
      adultConfirmed: true,
    })).toEqual({ ok: false, reason: "REQUIRED_DOCUMENTS" });
  });

  it("recusa quando a pessoa nao confirma que possui 18 anos", () => {
    expect(createLegalAcceptancePayload(config, {
      termsAccepted: true,
      privacyAccepted: true,
      adultConfirmed: false,
    })).toEqual({ ok: false, reason: "ADULT_CONFIRMATION" });
  });

  it("recusa payload montado com uma versao antiga", () => {
    const current = createLegalAcceptancePayload(config, {
      termsAccepted: true,
      privacyAccepted: true,
      adultConfirmed: true,
    });
    if (!current.ok) throw new Error("fixture inválida");

    const stale = {
      ...current.payload,
      documents: current.payload.documents.map((document) =>
        document.type === "TERMS" ? { ...document, version: "0.9.0" } : document),
    };

    expect(validateLegalAcceptancePayload(config, stale))
      .toEqual({ ok: false, reason: "STALE_DOCUMENT" });
  });

  it("gera o payload com as versoes e hashes exatos publicados", () => {
    const result = createLegalAcceptancePayload(config, {
      termsAccepted: true,
      privacyAccepted: true,
      adultConfirmed: true,
    });

    expect(result).toEqual({
      ok: true,
      payload: {
        adultConfirmed: true,
        documents: [
          { type: "TERMS", version: "1.0.0", sha256: "a".repeat(64) },
          { type: "PRIVACY", version: "1.0.0", sha256: "b".repeat(64) },
        ],
      },
    });
  });
});
