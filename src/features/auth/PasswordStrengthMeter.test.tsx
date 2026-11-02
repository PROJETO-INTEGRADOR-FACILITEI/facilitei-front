import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PasswordStrengthMeter } from "./PasswordStrengthMeter";

function render(password: string, userInputs?: string[]) {
  return renderToStaticMarkup(
    <PasswordStrengthMeter
      id="password-help"
      password={password}
      userInputs={userInputs}
    />,
  );
}

describe("PasswordStrengthMeter", () => {
  it("orienta o tamanho minimo sem atribuir uma forca enganosa", () => {
    const markup = render("curta");

    expect(markup).toContain("Use pelo menos 12 caracteres.");
    expect(markup).not.toContain('role="progressbar"');
    expect(markup).not.toContain("Fraca");
  });

  it.each([
    ["abcdefghijkl", "Fraca", "1"],
    ["VentoAzul2026", "Razoável", "2"],
    ["orquidea atlas cobre neblina", "Forte", "3"],
  ])("mostra a forca de %s com texto e valor acessivel", (password, label, value) => {
    const markup = render(password);

    expect(markup).toContain(label);
    expect(markup).toContain('role="progressbar"');
    expect(markup).toContain(`aria-valuenow="${value}"`);
    expect(markup).toContain(`aria-valuetext="${label}"`);
    expect(markup).not.toContain(password);
  });

  it("publica uma sugestao textual em uma regiao viva", () => {
    const markup = render("ArthurFaria2026!", ["Arthur Faria"]);

    expect(markup).toContain('id="password-help"');
    expect(markup).toContain('aria-live="polite"');
    expect(markup).toContain("Uma frase mais longa");
    expect(markup).not.toContain("ArthurFaria2026!");
  });
});
