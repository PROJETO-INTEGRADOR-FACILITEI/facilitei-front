import { useEffect, useState, type RefObject } from "react";

type HorizontalScrollProgressProps = {
  targetRef: RefObject<HTMLElement | null>;
  className?: string;
  label?: string;
};

type ScrollMetrics = {
  canScroll: boolean;
  progress: number;
  thumbLeft: number;
  thumbWidth: number;
};

const EMPTY_METRICS: ScrollMetrics = {
  canScroll: false,
  progress: 0,
  thumbLeft: 0,
  thumbWidth: 100,
};

const round = (value: number) => Math.round(value * 10_000) / 10_000;

function readScrollMetrics(target: HTMLElement): ScrollMetrics {
  const { clientWidth, scrollLeft, scrollWidth } = target;
  const maxScrollLeft = Math.max(scrollWidth - clientWidth, 0);
  if (clientWidth <= 0 || scrollWidth <= clientWidth || maxScrollLeft === 0) {
    return EMPTY_METRICS;
  }

  const progress = Math.min(Math.max(scrollLeft / maxScrollLeft, 0), 1);
  const thumbWidth = Math.min((clientWidth / scrollWidth) * 100, 100);

  return {
    canScroll: true,
    progress: round(progress * 100),
    thumbLeft: round(progress * (100 - thumbWidth)),
    thumbWidth: round(thumbWidth),
  };
}

export function HorizontalScrollProgress({
  targetRef,
  className = "",
  label = "Posição das categorias",
}: HorizontalScrollProgressProps) {
  const [metrics, setMetrics] = useState<ScrollMetrics>(EMPTY_METRICS);

  useEffect(() => {
    const target = targetRef.current;
    if (!target) return;

    const updateMetrics = () => setMetrics(readScrollMetrics(target));
    updateMetrics();
    target.addEventListener("scroll", updateMetrics, { passive: true });
    window.addEventListener("resize", updateMetrics);

    const resizeObserver =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(updateMetrics);
    resizeObserver?.observe(target);

    return () => {
      target.removeEventListener("scroll", updateMetrics);
      window.removeEventListener("resize", updateMetrics);
      resizeObserver?.disconnect();
    };
  }, [targetRef]);

  if (!metrics.canScroll) return null;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(metrics.progress)}
      className={`relative h-1 overflow-hidden rounded-full bg-primary/15 ${className}`}
    >
      <span
        className="absolute inset-y-0 rounded-full bg-primary/65"
        style={{
          left: `${metrics.thumbLeft}%`,
          width: `${metrics.thumbWidth}%`,
        }}
      />
    </div>
  );
}
