import { describe, expect, it } from "vitest";
import * as clientRegistration from "./personalDataValidation";

type PersonalData = {
  nome: string;
  email: string;
  senha: string;
};

type PersonalDataValidator = (data: PersonalData) => string | null;

const validator = (
  clientRegistration as unknown as {
    validateClientPersonalData?: PersonalDataValidator;
  }
).validateClientPersonalData;

const validate = (senha: string) => {
  expect(validator).toBeTypeOf("function");
  if (!validator) return null;
  return validator({
    nome: "Mariana Oliveira",
    email: "mariana@example.com",
    senha,
  });
};

describe("primeiro passo do cadastro de cliente", () => {
  it.each([
    "LuaVerdeAzul",
    `${"x".repeat(71)}9`,
    "cafe azul perto da janela",
  ])("aceita a senha valida %s", (senha) => {
    expect(validate(senha)).toBeNull();
  });

  it("rejeita 11 e 73 caracteres", () => {
    expect(validate("a".repeat(11))).toBe(
      "A senha deve ter entre 12 e 72 caracteres.",
    );
    expect(validate("a".repeat(73))).toBe(
      "A senha deve ter entre 12 e 72 caracteres.",
    );
  });

  it("rejeita uma senha comum antes de enviar", () => {
    expect(validate("senha12345678")).toBe(
      "Escolha uma senha menos comum e mais difícil de adivinhar.",
    );
  });
});
