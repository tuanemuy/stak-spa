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
    if (parentId !== null) {
      const parent = nodes.get(parentId);
      if (!parent) {
        console.error(`Parent node ${parentId} not found`);
        return;
      }
      order = index !== undefined ? index : parent.children.length;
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
    if (parentId !== null) {
      const parent = updatedNodes.get(parentId);
      if (parent) {
        const newChildren = [...parent.children];
        // 重複チェック
        if (!newChildren.includes(newNode.id)) {
          newChildren.splice(order, 0, newNode.id);
          updatedNodes.set(parentId, {
            ...parent,
            children: newChildren,
          });
        }
      }
    }

    // 順序を再計算
    const reordered = reorderChildren(updatedNodes, parentId);

    // 整合性チェック（開発環境のみ）
    if (process.env.NODE_ENV === "development") {
      const addedNode = reordered.get(newNode.id);
      if (!addedNode) {
        console.error(`CRITICAL: Node ${newNode.id} disappeared after add`);
        return;
      }

      if (parentId !== null) {
        const parent = reordered.get(parentId);
        if (parent && !parent.children.includes(newNode.id)) {
          console.error(
            `CRITICAL: Node ${newNode.id} not in parent's children array`,
          );
          return;
        }
      }
    }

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
    const parentId = node.parentId;

    // 親の children から削除
    if (parentId !== null) {
      const parent = updatedNodes.get(parentId);
      if (parent) {
        updatedNodes.set(parentId, {
          ...parent,
          children: parent.children.filter((id) => id !== nodeId),
        });
      }
    }

    // ノード自体を削除（子ノードも再帰的に削除）
    const deleteRecursive = (id: string) => {
      const n = updatedNodes.get(id);
      if (n) {
        // 子ノードを先に削除
        for (const childId of n.children) {
          deleteRecursive(childId);
        }
        updatedNodes.delete(id);
      }
    };
    deleteRecursive(nodeId);

    // 順序を再計算
    const reordered = reorderChildren(updatedNodes, parentId);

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
    if (!node) {
      console.error(`Node ${nodeId} not found`);
      return;
    }

    const oldParentId = node.parentId;

    // 同じ位置への移動はスキップ
    if (oldParentId === newParentId) {
      const siblings = Array.from(nodes.values())
        .filter((n) => n.parentId === oldParentId)
        .sort((a, b) => a.order - b.order);
      const currentIndex = siblings.findIndex((n) => n.id === nodeId);
      if (currentIndex === newIndex) {
        return; // 同じ位置なので何もしない
      }
    }

    const updatedNodes = new Map(nodes);

    // 1. ノード自体のparentIdを更新（これにより、reorderChildrenが正しく動作する）
    updatedNodes.set(nodeId, {
      ...node,
      parentId: newParentId,
      order: newIndex,
    });

    // 2. 順序を再計算（parentIdベースで正しいchildren配列が再構築される）
    let reordered = updatedNodes;

    // 古い親の子の順序を再計算（移動したノードはもうparentId !== oldParentIdなので除外される）
    if (oldParentId !== null && oldParentId !== newParentId) {
      reordered = reorderChildren(reordered, oldParentId);
    }

    // 新しい親の子の順序を再計算（移動したノードがparentId === newParentIdなので含まれる）
    if (newParentId !== null) {
      reordered = reorderChildren(reordered, newParentId);
    }

    // ルートレベルの順序も再計算（どちらかがnullの場合）
    if (oldParentId === null || newParentId === null) {
      reordered = reorderChildren(reordered, null);
    }

    // 同じ親内での移動の場合は、再度並び替え
    if (oldParentId === newParentId && newParentId !== null) {
      reordered = reorderChildren(reordered, newParentId);
    }

    // 3. 整合性チェック（開発環境のみ）
    if (process.env.NODE_ENV === "development") {
      // ノードが存在することを確認
      const movedNode = reordered.get(nodeId);
      if (!movedNode) {
        console.error(`CRITICAL: Node ${nodeId} disappeared after move`);
        return; // 状態を更新しない
      }

      // 親のchildren配列に含まれているか確認
      if (newParentId !== null) {
        const parent = reordered.get(newParentId);
        if (parent && !parent.children.includes(nodeId)) {
          console.error(
            `CRITICAL: Node ${nodeId} not in parent's children array`,
          );
          return; // 状態を更新しない
        }
      }

      // 古い親のchildren配列から削除されているか確認
      if (oldParentId !== null && oldParentId !== newParentId) {
        const oldParent = reordered.get(oldParentId);
        if (oldParent?.children.includes(nodeId)) {
          console.error(
            `CRITICAL: Node ${nodeId} still in old parent's children array`,
          );
          return; // 状態を更新しない
        }
      }
    }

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
