import { describe, expect, it } from "vitest";
import { evaluatePassword, validatePassword } from "./passwordStrength";

const LENGTH_MESSAGE = "A senha deve ter entre 12 e 72 caracteres.";
const COMMON_MESSAGE =
  "Escolha uma senha menos comum e mais difícil de adivinhar.";

describe("validatePassword", () => {
  it("aceita os limites e uma frase-senha", () => {
    expect(validatePassword("LuaVerdeAzul")).toBeNull();
    expect(validatePassword(`${"x".repeat(71)}9`)).toBeNull();
    expect(validatePassword("cafe azul perto da janela")).toBeNull();
  });

  it("rejeita valores fora do intervalo de 12 a 72 caracteres", () => {
    expect(validatePassword("a".repeat(11))).toBe(LENGTH_MESSAGE);
    expect(validatePassword("a".repeat(73))).toBe(LENGTH_MESSAGE);
  });

  it("rejeita senhas comuns e variacoes obvias da marca", () => {
    expect(validatePassword("senha12345678")).toBe(COMMON_MESSAGE);
    expect(validatePassword("qwertyuiop12")).toBe(COMMON_MESSAGE);
    expect(validatePassword("facilitei1234")).toBe(COMMON_MESSAGE);
    expect(validatePassword("F@c1l1t31-123")).toBe(COMMON_MESSAGE);
  });
});

describe("evaluatePassword", () => {
  it("distingue senha vazia e senha ainda incompleta", () => {
    expect(evaluatePassword("")).toMatchObject({
      level: "empty",
      score: 0,
      isAllowed: false,
    });
    expect(evaluatePassword("curta")).toMatchObject({
      level: "incomplete",
      score: 0,
      isAllowed: false,
    });
  });

  it("retorna rotulos de forca em portugues", () => {
    expect(evaluatePassword("abcdefghijkl").label).toBe("Fraca");
    expect(evaluatePassword("VentoAzul2026").label).toBe("Razoável");
    expect(evaluatePassword("orquidea atlas cobre neblina").label).toBe("Forte");
  });

  it("usa nome e email apenas para tornar a estimativa mais realista", () => {
    const password = "ArthurFaria2026!";
    const withoutPersonalData = evaluatePassword(password);
    const withPersonalData = evaluatePassword(password, [
      "Arthur Faria",
      "arthur@example.com",
    ]);

    expect(withPersonalData.score).toBeLessThan(withoutPersonalData.score);
    expect(withPersonalData.isAllowed).toBe(true);
  });
});
