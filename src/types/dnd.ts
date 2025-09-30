/**
 * ドラッグアンドドロップのデータ型定義
 */

/**
 * ドラッグ可能なアイテムの種類
 */
export type DraggableType = "element" | "node";

/**
 * Elementパレットからドラッグされるアイテム
 */
export interface DraggableElement {
  type: "element";
  elementType: string;
}

/**
 * 既存のNodeがドラッグされるアイテム
 */
export interface DraggableNode {
  type: "node";
  nodeId: string;
}

/**
 * ドラッグ可能なアイテム
 */
export type DraggableItem = DraggableElement | DraggableNode;

/**
 * ドロップ可能な位置
 */
export interface DropPosition {
  /** ドロップ先の親ノードID（null = ルート） */
  parentId: string | null;
  /** ドロップ先の順序（既存の子の前に挿入） */
  index: number;
}
