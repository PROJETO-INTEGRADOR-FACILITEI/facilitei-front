// @vitest-environment jsdom

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen } from "@testing-library/react";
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

function renderWithProviders(children: ReactNode) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { enabled: false, retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <MemoryRouter initialEntries={["/about"]}>{children}</MemoryRouter>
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

  it("mantém o alvo de toque das notificações com pelo menos 44 pixels", () => {
    renderWithProviders(<NotificationCenter />);

    const notificationButton = screen.getByRole("button", {
      name: "Notificações",
    });

    expect(notificationButton.className).toContain("h-11");
    expect(notificationButton.className).toContain("w-11");
  });
});
