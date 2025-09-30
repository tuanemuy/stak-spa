import type { Breakpoint } from "@/types";

/**
 * デフォルトのブレークポイント設定
 * Tailwind CSSのデフォルトブレークポイントに準拠
 */
export const defaultBreakpoints: Breakpoint[] = [
  {
    name: "mobile",
    label: "モバイル",
    minWidth: null,
    maxWidth: 639,
    order: 0,
    icon: "📱",
  },
  {
    name: "tablet",
    label: "タブレット",
    minWidth: 640,
    maxWidth: 1023,
    order: 1,
    icon: "📱",
  },
  {
    name: "desktop",
    label: "デスクトップ",
    minWidth: 1024,
    maxWidth: null,
    order: 2,
    icon: "🖥️",
  },
];

/**
 * ブレークポイント名からブレークポイントを取得
 */
export const getBreakpoint = (name: string): Breakpoint | undefined => {
  return defaultBreakpoints.find((bp) => bp.name === name);
};

/**
 * 全ブレークポイントを優先順位順に取得
 */
export const getBreakpointsSorted = (): Breakpoint[] => {
  return [...defaultBreakpoints].sort((a, b) => a.order - b.order);
};
