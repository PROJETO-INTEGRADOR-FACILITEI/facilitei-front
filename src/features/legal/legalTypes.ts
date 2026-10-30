export type LegalDocumentSlug = "terms" | "privacy" | "subscription";
export type LegalDocumentType = "TERMS" | "PRIVACY" | "SUBSCRIPTION";

export interface LegalDocument {
  type: LegalDocumentType;
  title: string;
  version: string;
  effectiveDate: string;
  requiresReaccept: boolean;
  sha256: string;
  markdown: string;
}

export interface LegalDocumentMetadata {
  version: string;
  effectiveDate: string;
  requiresReaccept: boolean;
  sha256: string;
}

export interface LegalConfig {
  operatorType: "INDIVIDUAL" | "COMPANY";
  displayName: string;
  legalName: string | null;
  taxId: string | null;
  businessAddress: string | null;
  contactEmail: string | null;
  profileComplete: boolean;
  paymentsMode: "TEST" | "LIVE";
  adultOnly: boolean;
  documents: Record<LegalDocumentType, LegalDocumentMetadata>;
}
