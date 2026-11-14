import { beforeEach, describe, expect, it } from "vitest";
import { useAuthStore } from "./useAuthStore";

const cliente = { id: "7", nome: "Ana", role: "cliente" as const } as Parameters<
  ReturnType<typeof useAuthStore.getState>["login"]
>[0];

describe("useAuthStore", () => {
  beforeEach(() => useAuthStore.getState().logout());

  it("salvar o perfil não volta a pedir o aceite dos documentos", () => {
    const store = useAuthStore.getState();
    store.login(cliente);
    store.setLegalStatus({ requiresReaccept: false } as never);

    useAuthStore.getState().updateUser({ nome: "Ana Silva" });
    expect(useAuthStore.getState().legalCheckState).toBe("ready");
    expect(useAuthStore.getState().user?.nome).toBe("Ana Silva");

    // Mesmo usuário recarregado via login(): continua validado
    useAuthStore.getState().login({ ...cliente, nome: "Ana Silva Souza" });
    expect(useAuthStore.getState().legalCheckState).toBe("ready");
    expect(useAuthStore.getState().user?.nome).toBe("Ana Silva Souza");
  });

  it("login de outro usuário volta a verificar os documentos", () => {
    const store = useAuthStore.getState();
    store.login(cliente);
    store.setLegalStatus({ requiresReaccept: false } as never);

    useAuthStore.getState().login({ ...cliente, id: "8" });
    expect(useAuthStore.getState().legalCheckState).toBe("loading");
  });
});
