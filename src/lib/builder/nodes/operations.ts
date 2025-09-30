import { nanoid } from "nanoid";
import { err, ok, type Result } from "neverthrow";
import type { Node } from "@/types";
import { getElement } from "../elements/registry";
import { isDescendantOf } from "./tree";

/**
 * 新しいNodeを作成
 * Element定義のformDefinitionに基づいて、各フィールドのResponsive/Static設定を適用
 */
export const createNode = (
  elementType: string,
  parentId: string | null = null,
  order = 0,
): Result<Node, Error> => {
  const element = getElement(elementType);

  if (!element) {
    return err(new Error(`Element type ${elementType} not found`));
  }

  // デフォルトプロパティをStatic/Responsiveに変換
  const props: Record<string, Node["props"][string]> = {};
  const defaultProps = element.defaultProps as Record<string, unknown>;

  for (const field of element.formDefinition.fields) {
    const fieldValue = defaultProps[field.name];

    if (field.responsive) {
      // Responsiveフィールド: 最初のブレークポイント（mobile）にのみ値を設定
      props[field.name] = {
        type: "responsive",
        values: {
          mobile: fieldValue,
        },
      };
    } else {
      // Staticフィールド: 直接値を設定
      props[field.name] = {
        type: "static",
        value: fieldValue,
      };
    }
  }

  const node: Node = {
    id: nanoid(),
    elementType,
    props,
    parentId,
    order,
    children: [],
  };

  return ok(node);
};

/**
 * Nodeを複製
 */
export const duplicateNode = (
  nodes: Map<string, Node>,
  nodeId: string,
): Result<Node, Error> => {
  const original = nodes.get(nodeId);
  if (!original) {
    return err(new Error(`Node ${nodeId} not found`));
  }

  const duplicated: Node = {
    ...original,
    id: nanoid(),
    order: original.order + 1,
    children: [], // 子ノードは複製しない（Phase 1では）
  };

  return ok(duplicated);
};

/**
 * Nodeの移動が有効かどうかを検証
 */
export const validateNodeMove = (
  nodes: Map<string, Node>,
  nodeId: string,
  newParentId: string | null,
): Result<void, Error> => {
  const node = nodes.get(nodeId);
  if (!node) {
    return err(new Error(`Node ${nodeId} not found`));
  }

  // 自分自身の子孫に移動しようとしていないか
  if (newParentId && isDescendantOf(nodes, newParentId, nodeId)) {
    return err(new Error("Cannot move node to its own descendant"));
  }

  // 親が子を持てるかどうか
  if (newParentId) {
    const parent = nodes.get(newParentId);
    if (!parent) {
      return err(new Error(`Parent node ${newParentId} not found`));
    }

    const element = getElement(parent.elementType);
    if (!element?.allowChildren) {
      return err(new Error("Parent element does not allow children"));
    }
  }

  return ok(undefined);
};

/**
 * Nodeの順序を再計算
 */
export const reorderChildren = (
  nodes: Map<string, Node>,
  parentId: string | null,
): Map<string, Node> => {
  const children = Array.from(nodes.values())
    .filter((node) => node.parentId === parentId)
    .sort((a, b) => a.order - b.order);

  const updated = new Map(nodes);

  children.forEach((child, index) => {
    updated.set(child.id, {
      ...child,
      order: index,
    });
  });

  return updated;
};
