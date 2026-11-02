import { describe, expect, it } from "vitest";
import { resolveInitialSupportType, supportTypeLabels } from "./support";

describe("support type", () => {
  it("usa suporte geral como fluxo padrão", () => {
    expect(resolveInitialSupportType(null)).toBe("SUPORTE");
    expect(supportTypeLabels.SUPORTE).toBe("Suporte geral");
  });

  it("preserva atalhos explícitos de denúncia e disputa", () => {
    expect(resolveInitialSupportType("denuncia")).toBe("DENUNCIA");
    expect(resolveInitialSupportType("disputa")).toBe("DISPUTA");
  });
});
