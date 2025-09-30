import type { Breakpoint, Node, PropValue } from "@/types";
import { getBreakpointsSorted } from "./config";

/**
 * 単一プロパティの値を解決
 * - Static: そのまま返す
 * - Responsive: 継承チェーンを辿って最初に見つかった値を返す
 *
 * @param propValue プロパティ値（Static or Responsive）
 * @param breakpoint 現在のブレークポイント名
 * @param breakpoints ブレークポイント設定（省略可）
 * @param defaultValue デフォルト値（値が見つからない場合に返す）
 * @returns 解決された値
 */
export const resolvePropValue = (
  propValue: PropValue | undefined,
  breakpoint: string,
  breakpoints: Breakpoint[] = getBreakpointsSorted(),
  defaultValue?: unknown,
): unknown => {
  if (!propValue) {
    return defaultValue;
  }

  if (propValue.type === "static") {
    return propValue.value;
  }

  // Responsiveプロパティ: 継承チェーンを構築
  const sortedBreakpoints = [...breakpoints].sort((a, b) => a.order - b.order);

  const currentIndex = sortedBreakpoints.findIndex(
    (bp) => bp.name === breakpoint,
  );

  if (currentIndex === -1) {
    return defaultValue;
  }

  // 継承チェーン: mobile -> tablet -> desktop
  const inheritanceChain = sortedBreakpoints.slice(0, currentIndex + 1);

  // 後ろから順に探して最初に見つかった値を返す
  for (let i = inheritanceChain.length - 1; i >= 0; i--) {
    const bp = inheritanceChain[i];
    if (propValue.values[bp.name] !== undefined) {
      return propValue.values[bp.name];
    }
  }

  return defaultValue;
};

/**
 * Node全体のプロパティを解決（既存のresolveNodePropsと互換性あり）
 */
export const resolveAllNodeProps = (
  node: Node,
  breakpoint: string,
  breakpoints: Breakpoint[] = getBreakpointsSorted(),
): Record<string, unknown> => {
  const resolvedProps: Record<string, unknown> = {};

  for (const [propName, propValue] of Object.entries(node.props)) {
    resolvedProps[propName] = resolvePropValue(
      propValue,
      breakpoint,
      breakpoints,
    );
  }

  return resolvedProps;
};
