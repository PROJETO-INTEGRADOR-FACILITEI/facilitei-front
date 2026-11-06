// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { HomePage } from "./HomePage";

beforeAll(() => {
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

afterEach(cleanup);

describe("HomePage", () => {
  it("informa que o acesso profissional está gratuito durante o beta", () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    );

    expect(
      screen.getByText(
        "Durante o beta, profissionais usam o Facilitei sem mensalidade.",
      ),
    ).toBeTruthy();
  });

  it("mantém contraste explícito no card sobre a imagem em modo claro", () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    );

    const title = screen.getByText("Escolha com mais contexto");
    const description = screen.getByText("Veja portfólio, especialidades e avaliações");
    const card = title.closest("[data-context-card]");

    expect(title.className).toContain("text-[#173D36]");
    expect(description.className).toContain("text-[#36544B]");
    expect(card?.className).toContain("bg-[#FFFDF8]");
    expect(card?.className).toContain("border-[#173D36]/10");
  });
});
