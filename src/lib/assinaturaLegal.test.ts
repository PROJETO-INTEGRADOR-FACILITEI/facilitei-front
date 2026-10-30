import { describe, expect, it } from "vitest";
import type { LegalConfig } from "../features/legal/legalTypes";
import { createSubscriptionAcceptance } from "./assinaturaLegal";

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
    TERMS: { version: "1.0.0", effectiveDate: "2026-10-30", sha256: "a".repeat(64), requiresReaccept: true },
    PRIVACY: { version: "1.0.0", effectiveDate: "2026-10-30", sha256: "b".repeat(64), requiresReaccept: true },
    SUBSCRIPTION: { version: "1.2.0", effectiveDate: "2026-10-30", sha256: "c".repeat(64), requiresReaccept: true },
  },
};

describe("aceite da assinatura", () => {
  it("vincula o checkout somente à política de assinatura vigente", () => {
    expect(createSubscriptionAcceptance(config)).toEqual({
      adultConfirmed: true,
      documents: [{
        type: "SUBSCRIPTION",
        version: "1.2.0",
        sha256: "c".repeat(64),
      }],
    });
  });
});
