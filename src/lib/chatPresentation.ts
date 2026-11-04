import type { CSSProperties } from "react";

export const OUTGOING_MESSAGE_BACKGROUND = "#173D36";
export const OUTGOING_MESSAGE_FOREGROUND = "#F5F1E8";
export const OUTGOING_MESSAGE_META = "#CFD8D3";

export const OUTGOING_MESSAGE_STYLE = {
  backgroundColor: OUTGOING_MESSAGE_BACKGROUND,
  color: OUTGOING_MESSAGE_FOREGROUND,
} satisfies CSSProperties;

export const OUTGOING_MESSAGE_META_STYLE = {
  color: OUTGOING_MESSAGE_META,
} satisfies CSSProperties;
