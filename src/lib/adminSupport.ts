import type { AccountStatus } from "../types/api";

/** Opções de duração da punição. `null` = por tempo indeterminado. */
export const suspensionDurations: { value: string; label: string; days: number | null }[] = [
  { value: "1", label: "1 dia", days: 1 },
  { value: "3", label: "3 dias", days: 3 },
  { value: "7", label: "7 dias", days: 7 },
  { value: "15", label: "15 dias", days: 15 },
  { value: "30", label: "30 dias", days: 30 },
  { value: "90", label: "90 dias", days: 90 },
  { value: "custom", label: "Outro prazo (em dias)", days: null },
  { value: "indefinido", label: "Por tempo indeterminado", days: null },
];

/** Converte a escolha do formulário em dias (null = indeterminado). Lança erro se o prazo for inválido. */
export function resolveSuspensionDays(choice: string, customDays: string): number | null {
  if (choice === "indefinido") return null;
  if (choice === "custom") {
    const days = Number(customDays);
    if (!Number.isInteger(days) || days < 1 || days > 3650) {
      throw new Error("Informe um prazo entre 1 e 3650 dias.");
    }
    return days;
  }
  return Number(choice);
}

export const reportedUserAction = (status: AccountStatus) =>
  status === "SUSPENDED"
    ? { suspended: false, label: "Reativar conta" }
    : { suspended: true, label: "Suspender conta" };
