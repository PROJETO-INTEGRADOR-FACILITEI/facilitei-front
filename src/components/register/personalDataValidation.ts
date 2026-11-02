import { validatePassword } from "../../features/auth/passwordStrength";

type PersonalData = {
  nome: string;
  email: string;
  senha: string;
};

const validatePersonalData = ({ nome, email, senha }: PersonalData): string | null => {
  if (!nome.trim()) return "Informe seu nome completo.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return "Informe um e-mail válido.";
  }
  return validatePassword(senha);
};

export const validateClientPersonalData = validatePersonalData;
export const validateProfessionalPersonalData = validatePersonalData;
