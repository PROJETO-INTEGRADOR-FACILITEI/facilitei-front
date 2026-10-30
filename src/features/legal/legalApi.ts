import { get } from "../../lib/api";
import type {
  LegalConfig,
  LegalDocument,
  LegalDocumentSlug,
} from "./legalTypes";

export class LegalDocumentLoadError extends Error {
  constructor(options?: ErrorOptions) {
    super("Não foi possível carregar este documento agora. Tente novamente em instantes.", options);
    this.name = "LegalDocumentLoadError";
  }
}

export const loadLegalConfig = async (): Promise<LegalConfig> => {
  try {
    return await get<LegalConfig>("/legal/config");
  } catch (cause) {
    throw new LegalDocumentLoadError({ cause });
  }
};

export const loadLegalDocument = async (slug: LegalDocumentSlug): Promise<LegalDocument> => {
  try {
    return await get<LegalDocument>(`/legal/documents/${slug}`);
  } catch (cause) {
    throw new LegalDocumentLoadError({ cause });
  }
};
