/**
 * スペーシング値（4方向の余白）のパース・生成ユーティリティ
 */

import { formatSizeValue, parseSizeValue, type SizeValue } from "./size-value";

// Re-export for convenience
export { formatSizeValue, parseSizeValue };
export type { SizeValue };

export interface SpacingValue {
  mode: "unified" | "individual";
  unified?: SizeValue; // 統一モードの場合
  individual?: {
    // 個別モードの場合
    top: SizeValue;
    right: SizeValue;
    bottom: SizeValue;
    left: SizeValue;
  };
}

/**
 * CSS値文字列をパース（padding, margin形式）
 * 例: "1rem", "1rem 2rem", "1rem 2rem 3rem 4rem"
 */
export function parseSpacingValue(input: string): SpacingValue {
  const trimmed = input.trim();

  if (!trimmed) {
    return {
      mode: "unified",
      unified: { value: "0", unit: "px" },
    };
  }

  const parts = trimmed.split(/\s+/);

  // 単一値の場合は統一モード
  if (parts.length === 1) {
    return {
      mode: "unified",
      unified: parseSizeValue(parts[0]),
    };
  }

  // 複数値の場合は個別モード
  // CSS shorthand: top, right, bottom, left
  let top: string;
  let right: string;
  let bottom: string;
  let left: string;

  if (parts.length === 2) {
    // "1rem 2rem" => top/bottom: 1rem, right/left: 2rem
    [top, right] = parts;
    bottom = top;
    left = right;
  } else if (parts.length === 3) {
    // "1rem 2rem 3rem" => top: 1rem, right/left: 2rem, bottom: 3rem
    [top, right, bottom] = parts;
    left = right;
  } else {
    // "1rem 2rem 3rem 4rem" => top, right, bottom, left
    [top, right, bottom, left] = parts;
  }

  return {
    mode: "individual",
    individual: {
      top: parseSizeValue(top),
      right: parseSizeValue(right),
      bottom: parseSizeValue(bottom),
      left: parseSizeValue(left),
    },
  };
}

/**
 * SpacingValueをCSS文字列に変換
 */
export function formatSpacingValue(spacing: SpacingValue): string {
  if (spacing.mode === "unified" && spacing.unified) {
    return formatSizeValue(spacing.unified);
  }

  if (spacing.mode === "individual" && spacing.individual) {
    const { top, right, bottom, left } = spacing.individual;

    // 4つとも同じ値なら統一形式に
    const topStr = formatSizeValue(top);
    const rightStr = formatSizeValue(right);
    const bottomStr = formatSizeValue(bottom);
    const leftStr = formatSizeValue(left);

    if (
      topStr === rightStr &&
      rightStr === bottomStr &&
      bottomStr === leftStr
    ) {
      return topStr;
    }

    // top/bottom と right/left が同じなら2値形式
    if (topStr === bottomStr && rightStr === leftStr) {
      return `${topStr} ${rightStr}`;
    }

    // top, right/left, bottom の3値形式
    if (rightStr === leftStr) {
      return `${topStr} ${rightStr} ${bottomStr}`;
    }

    // 4値形式
    return `${topStr} ${rightStr} ${bottomStr} ${leftStr}`;
  }

  return "0";
}

/**
 * デフォルトのスペーシング値
 */
export const DEFAULT_SPACING_UNITS = ["px", "rem", "em"] as const;
