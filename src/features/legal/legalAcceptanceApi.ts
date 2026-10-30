import { get, post } from "../../lib/api";
import type { LegalAcceptanceRequest } from "../../types/api";
import type { LegalDocumentType } from "./legalTypes";

export type LegalAcceptancePayload = LegalAcceptanceRequest;

export interface LegalStatus {
  adultConfirmed: boolean;
  requiresReaccept: boolean;
  documents: Record<LegalDocumentType, {
    version: string;
    sha256: string;
    accepted: boolean;
    requiresReaccept: boolean;
  }>;
}

export const loadLegalStatus = () => get<LegalStatus>("/legal/status");

export const acceptLegalDocuments = (payload: LegalAcceptancePayload) =>
  post<LegalStatus>("/legal/acceptances", payload);
