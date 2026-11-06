import { describe, expect, it } from "vitest";
import type { AssinaturaPrestador } from "../types/api";
import { getSubscriptionPresentation } from "./assinatura";

const assinatura = (
  overrides: Partial<AssinaturaPrestador> = {},
): AssinaturaPrestador => ({
  status: "NONE",
  ativa: false,
  ativaAte: null,
  checkoutUrl: null,
  valorCentavos: null,
  cobrancaHabilitada: false,
  paymentMode: "TEST",
  testEnvironment: true,
  ...overrides,
});

describe("apresentação da assinatura profissional", () => {
  it("libera o beta gratuito sem checkout nem aviso de ambiente de teste", () => {
    expect(getSubscriptionPresentation(assinatura())).toEqual({
      eyebrow: "Beta gratuito",
      title: "Sua vitrine está liberada",
      description:
        "Durante o beta, seu perfil, suas solicitações e o chat ficam liberados sem mensalidade.",
      showCheckout: false,
      showTestEnvironment: false,
    });
  });

  it("preserva a apresentação da assinatura quando a cobrança está ativa", () => {
    expect(
      getSubscriptionPresentation(
        assinatura({ cobrancaHabilitada: true, testEnvironment: true }),
      ),
    ).toEqual({
      eyebrow: "Plano do profissional",
      title: "Sua vitrine ativa no Facilitei",
      description:
        "A mensalidade mantém seu perfil visível para clientes e libera o recebimento e aceite de novos serviços.",
      showCheckout: true,
      showTestEnvironment: true,
    });
  });
});
