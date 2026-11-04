// @vitest-environment jsdom

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useAuthStore } from "../../store/useAuthStore";
import { NotificationCenter } from "../notifications/NotificationCenter";
import { ThemeProvider } from "../theme/ThemeProvider";
import { Header } from "./Header";

vi.mock("../../hooks/usePushNotifications", () => ({
  usePushNotifications: () => ({
    config: undefined,
    capability: "unsupported",
    isChanging: false,
    enable: vi.fn(),
  }),
}));

const authenticatedClient = {
  id: "1",
  nome: "Arthur Estrela",
  email: "arthur@example.com",
  telefone: "31999999999",
  avatarUrl: "",
  notaCliente: 5,
  endereco: {
    rua: "Rua Teste",
    numero: "1",
    bairro: "Centro",
    cidade: "Belo Horizonte",
    estado: "MG",
    cep: "30000000",
  },
  role: "cliente" as const,
};

function renderWithProviders(
  children: ReactNode,
  { initialEntry = "/about", unread = 0 } = {},
) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { enabled: false, retry: false },
      mutations: { retry: false },
    },
  });
  queryClient.setQueryData(["notifications"], []);
  queryClient.setQueryData(["notifications-unread-count"], unread);

  return render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <MemoryRouter initialEntries={[initialEntry]}>{children}</MemoryRouter>
      </ThemeProvider>
    </QueryClientProvider>,
  );
}

describe("Header mobile", () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: authenticatedClient,
      isAuthenticated: true,
      isInitialized: true,
    });
  });

  afterEach(() => {
    cleanup();
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
      isInitialized: false,
    });
  });

  it("contém a identidade e as ações dentro da largura do viewport", () => {
    const { container } = renderWithProviders(<Header />);
    const header = container.querySelector("header");
    const inner = header?.firstElementChild as HTMLElement | null;
    const logo = screen.getByLabelText("Facilitei — página inicial");
    const menuButton = screen.getByRole("button", { name: "Abrir menu" });

    expect(header?.className).toContain("w-full");
    expect(header?.className).toContain("max-w-[100vw]");
    expect(header?.className).toContain("overflow-x-clip");
    expect(inner?.className).toContain("w-full");
    expect(inner?.className).toContain("min-w-0");
    expect(logo.parentElement?.className).toContain("shrink");
    expect(logo.parentElement?.className).toContain("overflow-hidden");
    expect(menuButton.parentElement?.className).toContain("shrink-0");
  });

  it("soma a safe area ao espaçamento vertical sem colar as ações no topo", () => {
    const { container } = renderWithProviders(<Header />);
    const header = container.querySelector("header") as HTMLElement;

    expect(header.style.paddingTop).toBe(
      "calc(env(safe-area-inset-top) + var(--header-block-padding))",
    );
    expect(header.style.paddingBottom).toBe("var(--header-block-padding)");
    expect(header.className).toContain("[--header-block-padding:0.625rem]");
  });

  it("mantém o alvo de toque das notificações com pelo menos 44 pixels", () => {
    renderWithProviders(<NotificationCenter />);

    const notificationButton = screen.getByRole("button", {
      name: "Notificações",
    });

    expect(notificationButton.className).toContain("h-11");
    expect(notificationButton.className).toContain("w-11");
  });

  it("expõe os atalhos administrativos e fecha o menu com Escape", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Header />, { initialEntry: "/admin" });
    const openMenu = screen.getByRole("button", { name: "Abrir menu" });

    expect(openMenu.getAttribute("aria-expanded")).toBe("false");
    expect(openMenu.getAttribute("aria-controls")).toBe("mobile-navigation-menu");

    await user.click(openMenu);

    expect(openMenu.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("link", { name: /Meu perfil/ })).toBeTruthy();
    expect(screen.getByRole("link", { name: /Configurações/ })).toBeTruthy();

    await user.keyboard("{Escape}");
    await waitFor(() =>
      expect(screen.queryByRole("button", { name: "Fechar menu" })).toBeNull(),
    );
  });

  it("abre notificações com badge limitado e fecha o painel com Escape", async () => {
    const user = userEvent.setup();
    renderWithProviders(<NotificationCenter />, { unread: 12 });
    const notificationButton = screen.getByRole("button", {
      name: "12 notificações não lidas",
    });

    expect(notificationButton.getAttribute("aria-controls")).toBe(
      "notification-panel",
    );
    expect(screen.getByText("9+")).toBeTruthy();

    await user.click(notificationButton);
    expect(
      screen.getByRole("region", { name: "Painel de notificações" }),
    ).toBeTruthy();

    await user.keyboard("{Escape}");
    expect(
      screen.queryByRole("region", { name: "Painel de notificações" }),
    ).toBeNull();
  });
});
