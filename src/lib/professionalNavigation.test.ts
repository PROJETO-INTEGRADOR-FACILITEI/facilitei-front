import { describe, expect, it } from "vitest";
import {
  getProfessionalProfilePath,
  professionalPostRegistrationPath,
} from "./professionalNavigation";

describe("professionalNavigation", () => {
  it("leva o profissional recém-cadastrado direto para o painel", () => {
    expect(professionalPostRegistrationPath).toBe("/painel");
  });

  it("mantém o perfil no painel quando o card pertence à jornada autenticada", () => {
    expect(getProfessionalProfilePath("42", "/painel")).toBe(
      "/painel/profissionais/42",
    );
    expect(
      getProfessionalProfilePath(
        "42",
        "/painel/profissionais",
      ),
    ).toBe("/painel/profissionais/42");
  });

  it("preserva o perfil público fora do painel", () => {
    expect(getProfessionalProfilePath("42", "/profissionais")).toBe(
      "/trabalhador/42",
    );
  });
});
