// @vitest-environment jsdom

import { act, cleanup, render, screen } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { HorizontalScrollProgress } from "./HorizontalScrollProgress";

function ScrollHarness() {
  const targetRef = useRef<HTMLDivElement>(null);

  return (
    <>
      <div ref={targetRef} data-testid="horizontal-scroll-target" />
      <HorizontalScrollProgress targetRef={targetRef} />
    </>
  );
}

function setScrollMetrics({
  clientWidth,
  scrollWidth,
  scrollLeft,
}: {
  clientWidth: number;
  scrollWidth: number;
  scrollLeft: number;
}) {
  const target = screen.getByTestId("horizontal-scroll-target");
  Object.defineProperties(target, {
    clientWidth: { configurable: true, value: clientWidth },
    scrollWidth: { configurable: true, value: scrollWidth },
    scrollLeft: { configurable: true, value: scrollLeft, writable: true },
  });
  return target;
}

describe("HorizontalScrollProgress", () => {
  afterEach(cleanup);

  it("não exibe a barra quando todo o conteúdo cabe na área visível", () => {
    render(<ScrollHarness />);
    setScrollMetrics({ clientWidth: 300, scrollWidth: 300, scrollLeft: 0 });

    act(() => window.dispatchEvent(new Event("resize")));

    expect(
      screen.queryByRole("progressbar", { name: "Posição das categorias" }),
    ).toBeNull();
  });

  it("mostra a proporção visível e a posição atual da rolagem", () => {
    render(<ScrollHarness />);
    setScrollMetrics({ clientWidth: 200, scrollWidth: 500, scrollLeft: 100 });

    act(() => window.dispatchEvent(new Event("resize")));

    const rail = screen.getByRole("progressbar", {
      name: "Posição das categorias",
    });
    const thumb = rail.firstElementChild as HTMLElement;
    expect(rail.getAttribute("aria-valuenow")).toBe("33");
    expect(thumb.style.width).toBe("40%");
    expect(thumb.style.left).toBe("20%");
  });

  it("atualiza o indicador depois de rolar e redimensionar", () => {
    render(<ScrollHarness />);
    const target = setScrollMetrics({
      clientWidth: 200,
      scrollWidth: 500,
      scrollLeft: 0,
    });
    act(() => window.dispatchEvent(new Event("resize")));

    target.scrollLeft = 300;
    act(() => target.dispatchEvent(new Event("scroll")));
    const rail = screen.getByRole("progressbar", {
      name: "Posição das categorias",
    });
    expect((rail.firstElementChild as HTMLElement).style.left).toBe("60%");

    setScrollMetrics({ clientWidth: 250, scrollWidth: 500, scrollLeft: 250 });
    act(() => window.dispatchEvent(new Event("resize")));
    const thumb = screen.getByRole("progressbar", {
      name: "Posição das categorias",
    }).firstElementChild as HTMLElement;
    expect(thumb.style.width).toBe("50%");
    expect(thumb.style.left).toBe("50%");
  });
});
