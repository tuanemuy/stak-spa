import type { Node, PropValue, ResponsiveProps } from "@/types";
import { getElement } from "../elements/registry";

/**
 * 旧形式（ブレークポイント優先）のNodeを新形式（フィールド優先）に変換
 * @deprecated 既存データのマイグレーション用。新規作成時はcreateNodeを使用すること
 */
export const migrateNodeToFieldFirst = (
  oldNode: Omit<Node, "props"> & { props: ResponsiveProps },
): Node => {
  const element = getElement(oldNode.elementType);

  if (!element) {
    throw new Error(`Element type ${oldNode.elementType} not found`);
  }

  // 新しいprops構造を構築
  const newProps: Record<string, PropValue> = {};

  // Element定義のフィールドを走査
  for (const field of element.formDefinition.fields) {
    const fieldName = field.name;

    if (field.responsive) {
      // Responsiveフィールド: 各ブレークポイントから値を収集
      const values: Record<string, unknown> = {};

      for (const [breakpoint, breakpointProps] of Object.entries(
        oldNode.props,
      )) {
        if (breakpointProps[fieldName] !== undefined) {
          values[breakpoint] = breakpointProps[fieldName];
        }
      }

      newProps[fieldName] = {
        type: "responsive",
        values,
      };
    } else {
      // Staticフィールド: 最初に見つかったブレークポイントの値を使用
      let foundValue: unknown;

      for (const breakpointProps of Object.values(oldNode.props)) {
        if (breakpointProps[fieldName] !== undefined) {
          foundValue = breakpointProps[fieldName];
          break;
        }
      }

      newProps[fieldName] = {
        type: "static",
        value: foundValue,
      };
    }
  }

  return {
    ...oldNode,
    props: newProps,
  };
};

/**
 * 新形式（フィールド優先）のNodeを旧形式（ブレークポイント優先）に変換
 * @deprecated デバッグや互換性テスト用
 */
export const migrateNodeToBreakpointFirst = (
  newNode: Node,
  breakpoints: string[],
): Omit<Node, "props"> & { props: ResponsiveProps } => {
  const oldProps: ResponsiveProps = {};

  // 各ブレークポイントのpropsを構築
  for (const breakpoint of breakpoints) {
    oldProps[breakpoint] = {};

    for (const [fieldName, propValue] of Object.entries(newNode.props)) {
      if (propValue.type === "static") {
        // Staticフィールド: 全ブレークポイントで同じ値
        oldProps[breakpoint][fieldName] = propValue.value;
      } else if (propValue.type === "responsive") {
        // Responsiveフィールド: 該当ブレークポイントの値があれば設定
        if (propValue.values[breakpoint] !== undefined) {
          oldProps[breakpoint][fieldName] = propValue.values[breakpoint];
        }
      }
    }
  }

  return {
    ...newNode,
    props: oldProps,
  };
};

/**
 * Page全体のNodeをマイグレーション
 */
export const migratePageNodes = (
  nodes: Record<string, Omit<Node, "props"> & { props: ResponsiveProps }>,
): Record<string, Node> => {
  const migratedNodes: Record<string, Node> = {};

  for (const [id, node] of Object.entries(nodes)) {
    migratedNodes[id] = migrateNodeToFieldFirst(node);
  }

  return migratedNodes;
};
