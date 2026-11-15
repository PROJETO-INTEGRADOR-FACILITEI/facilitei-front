import { describe, expect, it } from "vitest";
import { codigoProfissao, encontrarProfissao, validarNovaProfissao } from "./profissoes";
import { formatTipoServico, registerProfissaoLabels, serviceCategories } from "../types/api";

describe("profissões", () => {
  it("gera o mesmo código da API a partir do nome", () => {
    expect(codigoProfissao("montador de  Móveis")).toBe("MONTADOR_DE_MOVEIS");
    expect(codigoProfissao("Técnico de TI")).toBe("TECNICO_DE_TI");
  });

  it("acha profissão existente pelo nome digitado", () => {
    const lista = [{ codigo: "PINTOR", nome: "Pintor", personalizada: false }];
    expect(encontrarProfissao(lista, "pintor")?.codigo).toBe("PINTOR");
    expect(encontrarProfissao(lista, "Montador")).toBeUndefined();
  });

  it("valida o nome da profissão nova", () => {
    expect(validarNovaProfissao("ab")).not.toBeNull();
    expect(validarNovaProfissao("<script>")).not.toBeNull();
    expect(validarNovaProfissao("Montador de móveis")).toBeNull();
  });

  it("usa o nome da API e coloca as personalizadas em Outras profissões", () => {
    registerProfissaoLabels([
      { codigo: "MONTADOR_DE_MOVEIS", nome: "Montador de móveis", personalizada: true },
    ]);
    expect(formatTipoServico("MONTADOR_DE_MOVEIS")).toBe("Montador de móveis");
    expect(formatTipoServico("BABA")).toBe("Babá");
    expect(formatTipoServico("Algo digitado")).toBe("Algo digitado");
    expect(serviceCategories["Outras profissões"]).toEqual(["MONTADOR_DE_MOVEIS"]);
  });
});
