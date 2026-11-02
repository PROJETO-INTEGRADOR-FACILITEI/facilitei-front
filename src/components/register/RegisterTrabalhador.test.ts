import { describe, expect, it } from "vitest";
import * as profissionalRegistration from "./personalDataValidation";

type PersonalData = {
  nome: string;
  email: string;
  senha: string;
};

type PersonalDataValidator = (data: PersonalData) => string | null;

const validator = (
  profissionalRegistration as unknown as {
    validateProfessionalPersonalData?: PersonalDataValidator;
  }
).validateProfessionalPersonalData;

const validate = (data: PersonalData) => {
  expect(validator).toBeTypeOf("function");
  if (!validator) return null;
  return validator(data);
};

describe("primeiro passo do cadastro profissional", () => {
  it("permite continuar quando nome, email e senha sao validos", () => {
    expect(validate({
      nome: "Arthur Faria Estrela",
      email: "arthur@example.com",
      senha: "senha-segura",
    })).toBeNull();
  });

  it("explica quando o nome nao foi preenchido", () => {
    expect(validate({
      nome: "   ",
      email: "arthur@example.com",
      senha: "senha-segura",
    })).toBe("Informe seu nome completo.");
  });

  it("explica quando o email e invalido", () => {
    expect(validate({
      nome: "Arthur Faria Estrela",
      email: "arthur@",
      senha: "senha-segura",
    })).toBe("Informe um e-mail válido.");
  });

  it("explica quando a senha esta fora do limite aceito pela API", () => {
    expect(validate({
      nome: "Arthur Faria Estrela",
      email: "arthur@example.com",
      senha: "curta",
    })).toBe("A senha deve ter entre 12 e 72 caracteres.");

    expect(validate({
      nome: "Arthur Faria Estrela",
      email: "arthur@example.com",
      senha: "a".repeat(73),
    })).toBe("A senha deve ter entre 12 e 72 caracteres.");
  });

  it.each([
    "LuaVerdeAzul",
    `${"x".repeat(71)}9`,
    "cafe azul perto da janela",
  ])("aceita a senha valida %s", (senha) => {
    expect(validate({
      nome: "Arthur Faria Estrela",
      email: "arthur@example.com",
      senha,
    })).toBeNull();
  });

  it("bloqueia escolhas comuns com uma mensagem especifica", () => {
    expect(validate({
      nome: "Arthur Faria Estrela",
      email: "arthur@example.com",
      senha: "senha12345678",
    })).toBe("Escolha uma senha menos comum e mais difícil de adivinhar.");
  });
});
