import { describe, expect, it } from "vitest";
import {
  getMobileMenuNavigationLinks,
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

  it("deixa perfil e configurações fora da navegação desktop e preserva os atalhos mobile", () => {
    const desktopLinks = getPanelNavigationLinks({ role: "cliente", admin: false }, false);
    const mobileLinks = getMobilePanelLinks({ role: "cliente", admin: false });

    expect(desktopLinks.map((link) => link.to)).toEqual([
      "/painel",
      "/painel/profissionais",
    ]);
    expect(mobileLinks.some((link) => link.to === "/painel/perfil")).toBe(true);
    expect(mobileLinks.some((link) => link.to === "/painel/configuracoes")).toBe(true);
  });

  it("mantém perfil e configurações no menu hambúrguer do painel para clientes e administradores", () => {
    const clientLinks = getMobileMenuNavigationLinks(
      { role: "cliente", admin: false },
      false,
    );
    const adminLinks = getMobileMenuNavigationLinks(
      { role: "cliente", admin: true },
      false,
    );

    expect(clientLinks.map((link) => link.to)).toEqual([
      "/painel",
      "/painel/profissionais",
      "/painel/perfil",
      "/painel/configuracoes",
    ]);
    expect(adminLinks.map((link) => link.to)).toEqual([
      "/painel",
      "/painel/profissionais",
      "/painel/perfil",
      "/admin",
      "/painel/configuracoes",
    ]);
  });

  it("mantém perfil e configurações no menu hambúrguer dentro da área administrativa", () => {
    const links = getMobileMenuNavigationLinks(
      { role: "cliente", admin: true },
      true,
    );

    expect(links.map((link) => link.to)).toEqual([
      "/admin",
      "/admin/usuarios",
      "/admin/servicos",
      "/painel",
      "/painel/perfil",
      "/painel/configuracoes",
    ]);
  });

  it("mantém a busca do cliente dentro do painel na barra inferior", () => {
    const links = getMobilePanelLinks({ role: "cliente", admin: false });

    expect(links.find((link) => link.icon === "search")?.to).toBe(
      "/painel/profissionais",
    );
  });
});
