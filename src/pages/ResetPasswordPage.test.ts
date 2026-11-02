import { describe, expect, it } from "vitest";
import * as resetPasswordPage from "../features/auth/resetPasswordValidation";

type ResetPasswordValidator = (
  password: string,
  confirmation: string,
) => string | null;

const validator = (
  resetPasswordPage as unknown as {
    validateResetPassword?: ResetPasswordValidator;
  }
).validateResetPassword;

const validate = (password: string, confirmation = password) => {
  expect(validator).toBeTypeOf("function");
  if (!validator) return null;
  return validator(password, confirmation);
};

describe("redefinicao de senha", () => {
  it.each([
    "LuaVerdeAzul",
    `${"x".repeat(71)}9`,
    "cafe azul perto da janela",
  ])("aceita a senha valida %s", (password) => {
    expect(validate(password)).toBeNull();
  });

  it("rejeita 11 e 73 caracteres", () => {
    expect(validate("a".repeat(11))).toBe(
      "A senha deve ter entre 12 e 72 caracteres.",
    );
    expect(validate("a".repeat(73))).toBe(
      "A senha deve ter entre 12 e 72 caracteres.",
    );
  });

  it("rejeita uma senha comum", () => {
    expect(validate("qwertyuiop12")).toBe(
      "Escolha uma senha menos comum e mais difícil de adivinhar.",
    );
  });

  it("rejeita senhas diferentes", () => {
    expect(validate("LuaVerdeAzul", "LuaVerdeRosa")).toBe(
      "As senhas não coincidem.",
    );
  });
});
