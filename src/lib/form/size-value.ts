/**
 * サイズ値のパース・生成ユーティリティ
 */

/**
 * サイズ入力の状態を表す型
 * - numeric: 数値 + 単位モード（例: 100px, 1.5rem）
 * - keyword: キーワードモード（例: auto, fit-content）
 */
export type SizeInputState =
  | {
      mode: "numeric";
      value: string; // 数値文字列
      unit: string; // "px", "rem", "%"等
    }
  | {
      mode: "keyword";
      value: string; // キーワード（"auto", "fit-content"等）
      lastNumeric: { value: string; unit: string }; // 復帰用の数値状態
    };

/**
 * 下位互換用のインターフェース（パース結果）
 */
export interface SizeValue {
  value: string;
  unit: string;
}

/**
 * CSS値の正規表現パターン
 * 例: "100px", "1.5rem", "auto", "50%", "100"
 */
const SIZE_REGEX =
  /^(-?[\d.]+)([a-z%]*)$|^(auto|fit-content|min-content|max-content)$/i;

/**
 * キーワード値のリスト
 */
const KEYWORD_VALUES = ["auto", "fit-content", "min-content", "max-content"];

/**
 * CSS値文字列をパース
 */
export function parseSizeValue(input: string): SizeValue {
  const trimmed = input.trim();

  const match = trimmed.match(SIZE_REGEX);

  if (!match) {
    // パースできない場合はそのまま返す
    return { value: trimmed, unit: "" };
  }

  // キーワード値の場合
  if (match[3]) {
    return { value: match[3], unit: "" };
  }

  // 数値 + 単位の場合
  return {
    value: match[1] || "",
    unit: match[2] || "",
  };
}

/**
 * CSS値文字列からSizeInputStateを生成
 */
export function parseSizeInputState(
  input: string,
  defaultUnit = "px",
): SizeInputState {
  const parsed = parseSizeValue(input);

  // キーワード値の場合
  if (isKeywordValue(input)) {
    return {
      mode: "keyword",
      value: parsed.value,
      lastNumeric: { value: "0", unit: defaultUnit },
    };
  }

  // 数値モード
  return {
    mode: "numeric",
    value: parsed.value,
    unit: parsed.unit || defaultUnit,
  };
}

/**
 * SizeValueをCSS文字列に変換
 */
export function formatSizeValue(size: SizeValue): string {
  if (!size.value) return "";

  // キーワード値の場合（unit が空）
  if (!size.unit || KEYWORD_VALUES.includes(size.value)) {
    return size.value;
  }

  return `${size.value}${size.unit}`;
}

/**
 * SizeInputStateをCSS文字列に変換
 */
export function formatSizeInputState(state: SizeInputState): string {
  if (state.mode === "keyword") {
    return state.value;
  }
  return `${state.value}${state.unit}`;
}

/**
 * CSS値が数値かどうか判定
 */
export function isNumericValue(value: string): boolean {
  const parsed = parseSizeValue(value);
  return !Number.isNaN(Number(parsed.value));
}

/**
 * CSS値がキーワードかどうか判定
 */
export function isKeywordValue(value: string): boolean {
  const trimmed = value.trim();
  return KEYWORD_VALUES.includes(trimmed);
}

/**
 * 利用可能な単位リスト（キーワード値は含まない）
 */
export const DEFAULT_SIZE_UNITS = ["px", "rem", "em", "%", "vw", "vh"] as const;

/**
 * デフォルトのプリセット（キーワード値専用）
 */
export const DEFAULT_SIZE_PRESETS = [
  { label: "Auto", value: "auto" },
  { label: "Fit", value: "fit-content" },
] as const;
