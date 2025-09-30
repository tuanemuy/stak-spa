import type { Breakpoint, Node } from "@/types";
import { getBreakpointsSorted } from "./config";
import { resolveAllNodeProps } from "./prop-resolver";

/**
 * ブレークポイントの優先順位に従ってプロパティを解決
 * - Static（type: "static"）のプロパティはそのまま返す
 * - Responsive（type: "responsive"）のプロパティは継承チェーンを構築して解決
 *
 * @deprecated 代わりに prop-resolver.ts の resolveAllNodeProps を使用してください
 */
export const resolveNodeProps = (
  node: Node,
  breakpoint: string,
  breakpoints: Breakpoint[] = getBreakpointsSorted(),
): Record<string, unknown> => {
  return resolveAllNodeProps(node, breakpoint, breakpoints);
};
