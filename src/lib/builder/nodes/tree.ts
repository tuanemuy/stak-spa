import type { Node } from "@/types";

/**
 * Nodeツリーからノードを検索
 */
export const findNode = (
  nodes: Map<string, Node>,
  nodeId: string,
): Node | undefined => {
  return nodes.get(nodeId);
};

/**
 * 親ノードを取得
 */
export const getParentNode = (
  nodes: Map<string, Node>,
  nodeId: string,
): Node | undefined => {
  const node = nodes.get(nodeId);
  if (!node || !node.parentId) return undefined;
  return nodes.get(node.parentId);
};

/**
 * 子ノードを取得（orderでソート済み）
 */
export const getChildNodes = (
  nodes: Map<string, Node>,
  nodeId: string,
): Node[] => {
  const node = nodes.get(nodeId);
  if (!node) return [];

  return node.children
    .map((childId) => nodes.get(childId))
    .filter((node): node is Node => node !== undefined)
    .sort((a, b) => a.order - b.order);
};

/**
 * ノードの深さを取得
 */
export const getNodeDepth = (
  nodes: Map<string, Node>,
  nodeId: string,
): number => {
  let depth = 0;
  let currentNode = nodes.get(nodeId);

  while (currentNode?.parentId) {
    depth++;
    currentNode = nodes.get(currentNode.parentId);
  }

  return depth;
};

/**
 * サブツリー全体を取得（自身を含む、深さ優先探索）
 */
export const getSubtree = (
  nodes: Map<string, Node>,
  nodeId: string,
): Node[] => {
  const result: Node[] = [];
  const node = nodes.get(nodeId);

  if (!node) return result;

  result.push(node);

  for (const childId of node.children) {
    result.push(...getSubtree(nodes, childId));
  }

  return result;
};

/**
 * ノードが別のノードの子孫かどうかを判定
 */
export const isDescendantOf = (
  nodes: Map<string, Node>,
  nodeId: string,
  ancestorId: string,
): boolean => {
  let currentNode = nodes.get(nodeId);

  while (currentNode?.parentId) {
    if (currentNode.parentId === ancestorId) return true;
    currentNode = nodes.get(currentNode.parentId);
  }

  return false;
};

/**
 * ルートノードのIDリストを取得
 */
export const getRootNodeIds = (nodes: Map<string, Node>): string[] => {
  return Array.from(nodes.values())
    .filter((node) => node.parentId === null)
    .sort((a, b) => a.order - b.order)
    .map((node) => node.id);
};
