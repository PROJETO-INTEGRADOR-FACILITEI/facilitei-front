import { getFieldErrors } from "../../lib/httpError";

/** Erros da API separados por campo, com o endereço em um objeto próprio. */
export interface RegisterFieldErrors {
  fields: Record<string, string>;
  endereco: Record<string, string>;
}

export const emptyRegisterErrors: RegisterFieldErrors = { fields: {}, endereco: {} };

export function splitRegisterErrors(error: unknown): RegisterFieldErrors {
  const result: RegisterFieldErrors = { fields: {}, endereco: {} };
  for (const [field, message] of Object.entries(getFieldErrors(error))) {
    if (field.startsWith("endereco.")) result.endereco[field.slice("endereco.".length)] = message;
    else if (field === "endereco") result.endereco.rua = message;
    else result.fields[field.split(/[.[]/)[0]] = message;
  }
  return result;
}

/** Em qual etapa do cadastro está o primeiro campo com erro (null se nenhum conhecido). */
export function firstErrorStep(errors: RegisterFieldErrors, stepByField: Record<string, number>): number | null {
  if (Object.keys(errors.endereco).length > 0 && stepByField.endereco) {
    const personal = Object.keys(errors.fields).map((f) => stepByField[f]).filter(Boolean) as number[];
    return Math.min(stepByField.endereco, ...personal);
  }
  const steps = Object.keys(errors.fields).map((f) => stepByField[f]).filter(Boolean) as number[];
  return steps.length ? Math.min(...steps) : null;
}
