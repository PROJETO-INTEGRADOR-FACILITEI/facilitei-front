// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { AboutPage } from "./AboutPage";

describe("AboutPage mobile", () => {
  afterEach(cleanup);

  it("contém os efeitos decorativos sem ampliar a largura da página", () => {
    const { container } = render(<AboutPage />);
    const page = container.firstElementChild as HTMLElement;
    const decoration = screen.getByTestId("about-decoration");
    const blobs = Array.from(decoration.children) as HTMLElement[];

    expect(page.className).toContain("isolate");
    expect(decoration.className).toContain("absolute");
    expect(decoration.className).toContain("inset-0");
    expect(decoration.className).toContain("overflow-hidden");
    expect(decoration.className).toContain("pointer-events-none");
    expect(blobs).toHaveLength(2);
    for (const blob of blobs) {
      expect(blob.className).toContain("h-64");
      expect(blob.className).toContain("w-64");
      expect(blob.className).toContain("sm:h-96");
      expect(blob.className).toContain("sm:w-96");
    }
  });
});
