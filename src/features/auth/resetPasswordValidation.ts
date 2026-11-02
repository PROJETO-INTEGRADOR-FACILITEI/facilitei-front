import { validatePassword } from "./passwordStrength";

export function validateResetPassword(
  password: string,
  confirmation: string,
): string | null {
  const passwordError = validatePassword(password);
  if (passwordError) return passwordError;
  if (password !== confirmation) return "As senhas não coincidem.";
  return null;
}
