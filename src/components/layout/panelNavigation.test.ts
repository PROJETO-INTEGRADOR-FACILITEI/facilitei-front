import { describe, expect, it } from "vitest";
import {
  getMobilePanelLinks,
  getPanelNavigationLinks,
  supportUtilityLink,
} from "./panelNavigation";

describe("panelNavigation", () => {
  it("retira o suporte da navegação principal e mantém acesso utilitário", () => {
    const clientLinks = getPanelNavigationLinks({ role: "cliente", admin: false }, false);
    const adminLinks = getPanelNavigationLinks({ role: "cliente", admin: true }, true);

    expect(clientLinks.some((link) => link.to === "/painel/suporte")).toBe(false);
    expect(adminLinks.some((link) => link.to === "/painel/suporte")).toBe(false);
    expect(supportUtilityLink).toEqual({
      to: "/painel/suporte",
      label: "Ajuda e suporte",
    });
  });

  it("mantém a barra inferior enxuta com quatro ações", () => {
    const links = getMobilePanelLinks({ role: "trabalhador", admin: false });

    expect(links).toHaveLength(4);
    expect(links.some((link) => link.to === "/painel/suporte")).toBe(false);
  });
});
