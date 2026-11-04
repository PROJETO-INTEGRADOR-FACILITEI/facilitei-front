// @vitest-environment jsdom

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { api } from "../lib/api";
import { SolicitarServicoPage } from "./SolicitarServicoPage";

vi.mock("../lib/api", () => ({
  api: { get: vi.fn() },
}));

describe("SolicitarServicoPage mobile", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("liga a lista de categorias ao indicador de rolagem", async () => {
    vi.mocked(api.get).mockResolvedValue({
      data: {
        content: [],
        page: 0,
        size: 12,
        totalElements: 0,
        totalPages: 0,
        last: true,
      },
    });
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <SolicitarServicoPage />
      </QueryClientProvider>,
    );

    const categories = screen.getByRole("region", {
      name: "Categorias de profissionais",
    });
    Object.defineProperties(categories, {
      clientWidth: { configurable: true, value: 200 },
      scrollWidth: { configurable: true, value: 500 },
      scrollLeft: { configurable: true, value: 0 },
    });
    act(() => window.dispatchEvent(new Event("resize")));

    expect(
      screen.getByRole("progressbar", { name: "Posição das categorias" }),
    ).toBeTruthy();
  });
});
