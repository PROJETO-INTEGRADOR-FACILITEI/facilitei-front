import { describe, expect, it } from "vitest";
import {
  OUTGOING_MESSAGE_BACKGROUND,
  OUTGOING_MESSAGE_FOREGROUND,
  OUTGOING_MESSAGE_META,
  OUTGOING_MESSAGE_STYLE,
} from "./chatPresentation";

function hexToRgb(hex: string) {
  const value = hex.replace("#", "");
  return {
    red: Number.parseInt(value.slice(0, 2), 16),
    green: Number.parseInt(value.slice(2, 4), 16),
    blue: Number.parseInt(value.slice(4, 6), 16),
  };
}

function relativeLuminance(hex: string) {
  const rgb = hexToRgb(hex);
  const channels = [rgb.red, rgb.green, rgb.blue].map((channel) => {
    const normalized = channel / 255;
    return normalized <= 0.03928
      ? normalized / 12.92
      : ((normalized + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrastRatio(first: string, second: string) {
  const firstLuminance = relativeLuminance(first);
  const secondLuminance = relativeLuminance(second);
  const lighter = Math.max(firstLuminance, secondLuminance);
  const darker = Math.min(firstLuminance, secondLuminance);
  return (lighter + 0.05) / (darker + 0.05);
}

describe("apresentação das mensagens enviadas", () => {
  it("mantém contraste WCAG AA no texto e nos metadados em qualquer tema", () => {
    expect(
      contrastRatio(OUTGOING_MESSAGE_BACKGROUND, OUTGOING_MESSAGE_FOREGROUND),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(OUTGOING_MESSAGE_BACKGROUND, OUTGOING_MESSAGE_META),
    ).toBeGreaterThanOrEqual(4.5);
    expect(OUTGOING_MESSAGE_STYLE).toEqual({
      backgroundColor: OUTGOING_MESSAGE_BACKGROUND,
      color: OUTGOING_MESSAGE_FOREGROUND,
    });
    expect(JSON.stringify(OUTGOING_MESSAGE_STYLE)).not.toContain("var(");
  });
});
