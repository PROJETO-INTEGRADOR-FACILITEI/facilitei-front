// @vitest-environment jsdom

import type { ReactElement } from "react";
import { describe, expect, it } from "vitest";
import { router } from "./index";

describe("legacy professional discovery route", () => {
  it("keeps the published URL public", () => {
    const legacyRoute = router.routes[0]?.children?.find(
      (route) => route.path === "dashboard/solicitar",
    );
    const redirect = legacyRoute?.element as ReactElement<{ to?: string }> | undefined;

    expect(redirect?.props.to).toBe("/profissionais");
  });
});
