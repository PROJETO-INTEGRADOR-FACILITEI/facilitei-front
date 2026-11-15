import { AxiosError, AxiosHeaders } from "axios";
import { describe, expect, it } from "vitest";
import { getErrorMessage, getFieldErrors } from "./httpError";
import { splitRegisterErrors, firstErrorStep } from "../components/register/registerFieldErrors";

const apiError = (status: number, data: unknown) =>
  new AxiosError("falhou", "ERR_BAD_REQUEST", undefined, undefined, {
    status,
    statusText: "",
    data,
    headers: {},
    config: { headers: new AxiosHeaders() },
  });

describe("mensagens de erro da API", () => {
  it("lista todos os campos quando há mais de um erro", () => {
    const error = apiError(400, {
      message: "Corrija os campos: ...",
      errors: [
        { field: "email", label: "E-mail", message: "Informe um e-mail válido." },
        { field: "endereco.cep", label: "CEP", message: "Preencha o campo CEP." },
      ],
    });
    expect(getErrorMessage(error, "x")).toBe(
      "Corrija os campos abaixo:\n• Informe um e-mail válido.\n• Preencha o campo CEP.",
    );
    expect(getFieldErrors(error)).toEqual({
      email: "Informe um e-mail válido.",
      "endereco.cep": "Preencha o campo CEP.",
    });
  });

  it("usa a mensagem da API quando não há lista de campos", () => {
    expect(getErrorMessage(apiError(400, { message: "Este e-mail já está cadastrado." }), "x")).toBe(
      "Este e-mail já está cadastrado.",
    );
  });

  it("explica falta de conexão e erros do servidor", () => {
    const offline = new AxiosError("Network Error", "ERR_NETWORK");
    expect(getErrorMessage(offline, "x")).toContain("Sem conexão");
    expect(getErrorMessage(apiError(502, "<html>"), "x")).toContain("servidor");
  });

  it("separa endereço e leva para a etapa do primeiro erro", () => {
    const errors = splitRegisterErrors(
      apiError(400, {
        errors: [
          { field: "endereco.cep", message: "Preencha o campo CEP." },
          { field: "sobre", message: "Conte um pouco sobre você." },
        ],
      }),
    );
    expect(errors.endereco).toEqual({ cep: "Preencha o campo CEP." });
    expect(firstErrorStep(errors, { endereco: 2, sobre: 4 })).toBe(2);
  });
});
