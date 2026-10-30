import { beforeEach, describe, expect, it, vi } from "vitest";
import { get } from "../../lib/api";
import { loadLegalDocument } from "./legalApi";

vi.mock("../../lib/api", () => ({
  get: vi.fn(),
}));

describe("legalApi", () => {
  beforeEach(() => {
    vi.mocked(get).mockReset();
  });

  it("carrega o documento publicado pelo backend sem alterar versao ou hash", async () => {
    vi.mocked(get).mockResolvedValue({
      type: "TERMS",
      title: "Termos de Uso",
      version: "1.0.0",
      effectiveDate: "2026-10-30",
      requiresReaccept: true,
      sha256: "a".repeat(64),
      markdown: "# Termos de Uso",
    });

    await expect(loadLegalDocument("terms")).resolves.toMatchObject({
      version: "1.0.0",
      sha256: "a".repeat(64),
    });
    expect(get).toHaveBeenCalledWith("/legal/documents/terms");
  });

  it("devolve uma mensagem segura quando o documento nao pode ser carregado", async () => {
    vi.mocked(get).mockRejectedValue(new Error("jdbc://segredo-interno"));

    await expect(loadLegalDocument("privacy")).rejects.toMatchObject({
      name: "LegalDocumentLoadError",
      message: "Não foi possível carregar este documento agora. Tente novamente em instantes.",
    });
  });
});
