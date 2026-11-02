import { ZxcvbnFactory } from "@zxcvbn-ts/core";
import {
  adjacencyGraphs,
  dictionary as commonDictionary,
} from "@zxcvbn-ts/language-common";
import {
  dictionary as portugueseDictionary,
  translations,
} from "@zxcvbn-ts/language-pt-br";

export type PasswordStrengthLevel =
  | "empty"
  | "incomplete"
  | "weak"
  | "reasonable"
  | "strong";

export type PasswordStrengthResult = {
  level: PasswordStrengthLevel;
  score: number;
  label: string;
  message: string;
  isAllowed: boolean;
};

export const PASSWORD_MIN_LENGTH = 12;
export const PASSWORD_MAX_LENGTH = 72;
export const PASSWORD_LENGTH_MESSAGE =
  "A senha deve ter entre 12 e 72 caracteres.";
export const PASSWORD_COMMON_MESSAGE =
  "Escolha uma senha menos comum e mais difícil de adivinhar.";

const estimator = new ZxcvbnFactory({
  dictionary: {
    ...commonDictionary,
    ...portugueseDictionary,
    productTerms: ["facilitei"],
  },
  graphs: adjacencyGraphs,
  translations,
});

const blockedPasswords = new Set(
  [
    "123456789012",
    "abcdefgh1234",
    "admin1234567",
    "password1234",
    "qwerty123456",
    "qwertyuiop12",
    "senha12345678",
  ].map(canonicalizePassword),
);

function canonicalizePassword(password: string): string {
  const substitutions: Record<string, string> = {
    "@": "a",
    "4": "a",
    "3": "e",
    "1": "i",
    "!": "i",
    "0": "o",
    "$": "s",
    "5": "s",
    "7": "t",
  };

  return Array.from(password.normalize("NFKD").toLocaleLowerCase("pt-BR"))
    .filter((character) => !/\p{M}/u.test(character))
    .map((character) => substitutions[character] ?? character)
    .filter((character) => /[\p{L}\p{N}]/u.test(character))
    .join("");
}

function isBlockedPassword(password: string): boolean {
  const canonical = canonicalizePassword(password);
  return blockedPasswords.has(canonical) || canonical.includes("facilitei");
}

function expandUserInputs(userInputs: string[]): string[] {
  const expanded = userInputs.flatMap((value) => {
    const trimmed = value.trim();
    if (!trimmed) return [];

    const parts = trimmed.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
    const collapsed = parts.join("");
    return [trimmed, collapsed, ...parts];
  });

  return [...new Set(expanded)];
}

export function validatePassword(password: string): string | null {
  if (
    password.length < PASSWORD_MIN_LENGTH ||
    password.length > PASSWORD_MAX_LENGTH
  ) {
    return PASSWORD_LENGTH_MESSAGE;
  }

  if (isBlockedPassword(password)) {
    return PASSWORD_COMMON_MESSAGE;
  }

  return null;
}

export function evaluatePassword(
  password: string,
  userInputs: string[] = [],
): PasswordStrengthResult {
  if (password.length === 0) {
    return {
      level: "empty",
      score: 0,
      label: "",
      message: "Use pelo menos 12 caracteres.",
      isAllowed: false,
    };
  }

  if (password.length < PASSWORD_MIN_LENGTH) {
    return {
      level: "incomplete",
      score: 0,
      label: "Ainda incompleta",
      message: `Faltam ${PASSWORD_MIN_LENGTH - password.length} caracteres.`,
      isAllowed: false,
    };
  }

  const { score } = estimator.check(password, expandUserInputs(userInputs));
  const validationMessage = validatePassword(password);

  if (score <= 1) {
    return {
      level: "weak",
      score,
      label: "Fraca",
      message:
        validationMessage ??
        "Evite palavras previsíveis, datas e sequências fáceis de adivinhar.",
      isAllowed: validationMessage === null,
    };
  }

  if (score <= 3) {
    return {
      level: "reasonable",
      score,
      label: "Razoável",
      message:
        validationMessage ??
        "Boa base. Uma frase mais longa pode deixar sua senha ainda mais forte.",
      isAllowed: validationMessage === null,
    };
  }

  return {
    level: "strong",
    score,
    label: "Forte",
    message:
      validationMessage ?? "Senha longa e difícil de adivinhar. Boa escolha.",
    isAllowed: validationMessage === null,
  };
}
