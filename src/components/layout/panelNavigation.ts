import { panelProfessionalsPath } from "../../lib/professionalNavigation";

export type PanelNavigationLink = {
  to: string;
  label: string;
  end?: boolean;
};

type PanelNavigationUser = {
  role: "cliente" | "trabalhador";
  admin?: boolean;
};

export type MobilePanelLink = PanelNavigationLink & {
  icon: "dashboard" | "search" | "credit-card" | "shield" | "user" | "cog";
};

export const supportUtilityLink = {
  to: "/painel/suporte",
  label: "Ajuda e suporte",
} as const;

export function getPanelNavigationLinks(
  user: PanelNavigationUser,
  isAdminArea: boolean,
): PanelNavigationLink[] {
  if (isAdminArea && user.admin) {
    return [
      { to: "/admin", label: "Visão geral", end: true },
      { to: "/admin/usuarios", label: "Usuários" },
      { to: "/admin/servicos", label: "Serviços" },
      { to: "/painel", label: "Meu painel" },
    ];
  }

  return [
    { to: "/painel", label: "Visão geral", end: true },
    user.role === "cliente"
      ? { to: panelProfessionalsPath, label: "Encontrar profissionais" }
      : { to: "/painel/assinatura", label: "Assinatura" },
    ...(user.admin ? [{ to: "/admin", label: "Admin" }] : []),
  ];
}

export function getMobileMenuNavigationLinks(
  user: PanelNavigationUser,
  isAdminArea: boolean,
): PanelNavigationLink[] {
  if (isAdminArea && user.admin) {
    return [
      ...getPanelNavigationLinks(user, true),
      { to: "/painel/perfil", label: "Meu perfil" },
      { to: "/painel/configuracoes", label: "Configurações" },
    ];
  }

  return [
    { to: "/painel", label: "Visão geral", end: true },
    user.role === "cliente"
      ? { to: panelProfessionalsPath, label: "Encontrar profissionais" }
      : { to: "/painel/assinatura", label: "Assinatura" },
    { to: "/painel/perfil", label: "Meu perfil" },
    ...(user.admin ? [{ to: "/admin", label: "Admin" }] : []),
    { to: "/painel/configuracoes", label: "Configurações" },
  ];
}

export function getMobilePanelLinks(user: PanelNavigationUser): MobilePanelLink[] {
  return [
    { to: "/painel", label: "Painel", icon: "dashboard", end: true },
    user.role === "cliente"
      ? { to: panelProfessionalsPath, label: "Buscar", icon: "search" }
      : { to: "/painel/assinatura", label: "Plano", icon: "credit-card" },
    user.admin
      ? { to: "/admin", label: "Admin", icon: "shield" }
      : { to: "/painel/perfil", label: "Perfil", icon: "user" },
    { to: "/painel/configuracoes", label: "Ajustes", icon: "cog" },
  ];
}
