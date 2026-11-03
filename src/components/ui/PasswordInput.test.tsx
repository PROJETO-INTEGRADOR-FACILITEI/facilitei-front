// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PasswordInput } from "./PasswordInput";

describe("PasswordInput", () => {
  it("alterna a visibilidade sem alterar o valor da senha", async () => {
    const user = userEvent.setup();

    render(
      <PasswordInput
        label="Senha"
        name="senha"
        value="Segredo123!"
        onChange={vi.fn()}
      />,
    );

    const input = screen.getByLabelText("Senha") as HTMLInputElement;
    const showButton = screen.getByRole("button", { name: "Mostrar senha" });
    input.focus();
    input.setSelectionRange(3, 7);

    expect(input.type).toBe("password");
    expect(input.value).toBe("Segredo123!");
    expect(showButton.getAttribute("aria-pressed")).toBe("false");

    await user.click(showButton);

    expect(input.type).toBe("text");
    expect(input.value).toBe("Segredo123!");
    expect(document.activeElement).toBe(input);
    expect(input.selectionStart).toBe(3);
    expect(input.selectionEnd).toBe(7);
    expect(
      screen.getByRole("button", { name: "Ocultar senha" }).getAttribute("aria-pressed"),
    ).toBe("true");

    await user.click(screen.getByRole("button", { name: "Ocultar senha" }));
    expect(input.type).toBe("password");
  });
});
