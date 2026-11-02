import { describe, expect, it } from "vitest";
import { reportedUserAction } from "./adminSupport";

describe("reportedUserAction", () => {
  it("oferece suspensão para uma conta ativa", () => {
    expect(reportedUserAction("ACTIVE")).toEqual({
      suspended: true,
      label: "Suspender conta",
    });
  });

  it("oferece reativação para uma conta suspensa", () => {
    expect(reportedUserAction("SUSPENDED")).toEqual({
      suspended: false,
      label: "Reativar conta",
    });
  });
});
