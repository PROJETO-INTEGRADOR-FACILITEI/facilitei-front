import type { LegalAcceptancePayload } from "../features/legal/legalAcceptanceApi";
import type { LegalConfig } from "../features/legal/legalTypes";

export function createSubscriptionAcceptance(config: LegalConfig): LegalAcceptancePayload {
  const subscription = config.documents.SUBSCRIPTION;
  return {
    adultConfirmed: true,
    documents: [{
      type: "SUBSCRIPTION",
      version: subscription.version,
      sha256: subscription.sha256,
    }],
  };
}
