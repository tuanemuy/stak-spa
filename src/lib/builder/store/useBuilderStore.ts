import { create } from "zustand";
import type { Node } from "@/types";
import {
  createNode,
  reorderChildren,
  validateNodeMove,
} from "../nodes/operations";
import { getRootNodeIds } from "../nodes/tree";

interface BuilderStore {
  // Nodeツリー
  nodes: Map<string, Node>;

  // 選択状態
  selectedNodeId: string | null;

  // レスポンシブ
  currentBreakpoint: string;

  // Actions - Node操作
  addNode: (
    elementType: string,
    index?: number,
    parentId?: string | null,
  ) => void;
  updateNode: (nodeId: string, updates: Partial<Node>) => void;
  updateNodeProps: (
    nodeId: string,
    propName: string,
    value: unknown,
    breakpoint?: string,
  ) => void;
  deleteNode: (nodeId: string) => void;
  moveNode: (
    nodeId: string,
    newParentId: string | null,
    newIndex: number,
  ) => void;
  duplicateNode: (nodeId: string) => void;

  // Actions - UI状態
  selectNode: (nodeId: string | null) => void;
  setBreakpoint: (breakpoint: string) => void;

  // Utilities
  getRootNodeIds: () => string[];
}

export const useBuilderStore = create<BuilderStore>((set, get) => ({
  nodes: new Map(),
  selectedNodeId: null,
  currentBreakpoint: "desktop",

  addNode: (elementType, index, parentId = null) => {
    const { nodes } = get();

    // 挿入位置を決定
    let order = 0;
    if (parentId) {
      const siblings = Array.from(nodes.values()).filter(
        (n) => n.parentId === parentId,
      );
      order = index !== undefined ? index : siblings.length;
    } else {
      const rootNodes = Array.from(nodes.values()).filter(
        (n) => n.parentId === null,
      );
      order = index !== undefined ? index : rootNodes.length;
    }

    const result = createNode(elementType, parentId, order);

    if (result.isErr()) {
      console.error("Failed to create node:", result.error);
      return;
    }

    const newNode = result.value;
    const updatedNodes = new Map(nodes);
    updatedNodes.set(newNode.id, newNode);

    // 親の children を更新
    if (parentId) {
      const parent = updatedNodes.get(parentId);
      if (parent) {
        updatedNodes.set(parentId, {
          ...parent,
          children: [...parent.children, newNode.id],
        });
      }
    }

    // 順序を再計算
    const reordered = reorderChildren(updatedNodes, parentId);

    set({ nodes: reordered, selectedNodeId: newNode.id });
  },

  updateNode: (nodeId, updates) => {
    const { nodes } = get();
    const node = nodes.get(nodeId);

    if (!node) {
      console.error(`Node ${nodeId} not found`);
      return;
    }

    const updatedNodes = new Map(nodes);
    updatedNodes.set(nodeId, { ...node, ...updates });

    set({ nodes: updatedNodes });
  },

  updateNodeProps: (nodeId, propName, value, breakpoint) => {
    const { nodes } = get();
    const node = nodes.get(nodeId);

    if (!node) {
      console.error(`Node ${nodeId} not found`);
      return;
    }

    const updatedNodes = new Map(nodes);
    const currentPropValue = node.props[propName];

    // プロパティ値の型に応じて更新
    let updatedPropValue: Node["props"][string];

    if (!currentPropValue) {
      // プロパティが存在しない場合は新規作成（breakpointがあればResponsive、なければStatic）
      if (breakpoint) {
        updatedPropValue = {
          type: "responsive",
          values: { [breakpoint]: value },
        };
      } else {
        updatedPropValue = {
          type: "static",
          value,
        };
      }
    } else if (currentPropValue.type === "static") {
      // Staticプロパティの更新
      updatedPropValue = {
        type: "static",
        value,
      };
    } else if (currentPropValue.type === "responsive" && breakpoint) {
      // Responsiveプロパティの更新
      updatedPropValue = {
        type: "responsive",
        values: {
          ...currentPropValue.values,
          [breakpoint]: value,
        },
      };
    } else {
      console.error(
        `Invalid update: ${propName} is responsive but no breakpoint specified`,
      );
      return;
    }

    updatedNodes.set(nodeId, {
      ...node,
      props: {
        ...node.props,
        [propName]: updatedPropValue,
      },
    });

    set({ nodes: updatedNodes });
  },

  deleteNode: (nodeId) => {
    const { nodes, selectedNodeId } = get();
    const node = nodes.get(nodeId);

    if (!node) {
      console.error(`Node ${nodeId} not found`);
      return;
    }

    const updatedNodes = new Map(nodes);

    // 親の children から削除
    if (node.parentId) {
      const parent = updatedNodes.get(node.parentId);
      if (parent) {
        updatedNodes.set(node.parentId, {
          ...parent,
          children: parent.children.filter((id) => id !== nodeId),
        });
      }
    }

    // ノード自体を削除（子ノードも再帰的に削除）
    const deleteRecursive = (id: string) => {
      const n = updatedNodes.get(id);
      if (n) {
        n.children.forEach(deleteRecursive);
        updatedNodes.delete(id);
      }
    };
    deleteRecursive(nodeId);

    // 順序を再計算
    const reordered = reorderChildren(updatedNodes, node.parentId);

    set({
      nodes: reordered,
      selectedNodeId: selectedNodeId === nodeId ? null : selectedNodeId,
    });
  },

  moveNode: (nodeId, newParentId, newIndex) => {
    const { nodes } = get();

    const validation = validateNodeMove(nodes, nodeId, newParentId);
    if (validation.isErr()) {
      console.error("Invalid move:", validation.error);
      return;
    }

    const node = nodes.get(nodeId);
    if (!node) return;

    const updatedNodes = new Map(nodes);

    // 古い親から削除
    if (node.parentId) {
      const oldParent = updatedNodes.get(node.parentId);
      if (oldParent) {
        updatedNodes.set(node.parentId, {
          ...oldParent,
          children: oldParent.children.filter((id) => id !== nodeId),
        });
      }
    }

    // 新しい親に追加
    if (newParentId) {
      const newParent = updatedNodes.get(newParentId);
      if (newParent) {
        const newChildren = [...newParent.children];
        newChildren.splice(newIndex, 0, nodeId);
        updatedNodes.set(newParentId, {
          ...newParent,
          children: newChildren,
        });
      }
    }

    // ノード自体を更新
    updatedNodes.set(nodeId, {
      ...node,
      parentId: newParentId,
      order: newIndex,
    });

    // 順序を再計算
    let reordered = reorderChildren(updatedNodes, node.parentId);
    reordered = reorderChildren(reordered, newParentId);

    set({ nodes: reordered });
  },

  duplicateNode: (nodeId) => {
    const { nodes } = get();
    const node = nodes.get(nodeId);

    if (!node) {
      console.error(`Node ${nodeId} not found`);
      return;
    }

    const result = createNode(node.elementType, node.parentId, node.order + 1);
    if (result.isErr()) {
      console.error("Failed to duplicate node:", result.error);
      return;
    }

    const duplicated = result.value;
    // 元のノードのプロパティをコピー
    duplicated.props = { ...node.props };

    const updatedNodes = new Map(nodes);
    updatedNodes.set(duplicated.id, duplicated);

    // 親の children を更新
    if (node.parentId) {
      const parent = updatedNodes.get(node.parentId);
      if (parent) {
        const index = parent.children.indexOf(nodeId);
        const newChildren = [...parent.children];
        newChildren.splice(index + 1, 0, duplicated.id);
        updatedNodes.set(node.parentId, {
          ...parent,
          children: newChildren,
        });
      }
    }

    // 順序を再計算
    const reordered = reorderChildren(updatedNodes, node.parentId);

    set({ nodes: reordered, selectedNodeId: duplicated.id });
  },

  selectNode: (nodeId) => {
    set({ selectedNodeId: nodeId });
  },

  setBreakpoint: (breakpoint) => {
    set({ currentBreakpoint: breakpoint });
  },

  getRootNodeIds: () => {
    const { nodes } = get();
    return getRootNodeIds(nodes);
  },
}));

// セレクタ関数（最適化のために使用）
export const useNode = (nodeId: string | null) =>
  useBuilderStore((state) => (nodeId ? state.nodes.get(nodeId) : null));

export const useSelectedNode = () =>
  useBuilderStore((state) => {
    const nodeId = state.selectedNodeId;
    return nodeId ? state.nodes.get(nodeId) : null;
  });

export const useRootNodeIds = () =>
  useBuilderStore((state) => state.getRootNodeIds());
