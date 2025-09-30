/**
 * ページ上に配置されたエレメントのインスタンス
 */
export interface Node {
  /** ノードの一意な識別子（UUID） */
  id: string;
  /** 元となるElementのtype */
  elementType: string;
  /** プロパティ値のマップ（フィールドごとにStatic/Responsiveを制御） */
  props: Record<string, PropValue>;
  /** 親ノードのID（null = ルートノード） */
  parentId: string | null;
  /** 同階層内での表示順序 */
  order: number;
  /** 子ノードのIDリスト */
  children: string[];
}

/**
 * Static（全ブレークポイント共通）のプロパティ値
 */
export interface StaticPropValue {
  type: "static";
  value: unknown;
}

/**
 * Responsive（ブレークポイントごとに異なる）のプロパティ値
 */
export interface ResponsivePropValue {
  type: "responsive";
  values: Record<string, unknown>;
}

/**
 * プロパティ値の型（Static or Responsive）
 */
export type PropValue = StaticPropValue | ResponsivePropValue;

/**
 * レスポンシブ対応のプロパティ値（後方互換性のため残す）
 * @deprecated 新しいPropValue型を使用してください
 */
export type ResponsiveProps = {
  [breakpoint: string]: Record<string, unknown>;
};

/**
 * ページ全体を表現するモデル
 */
export interface Page {
  /** ページの一意な識別子（UUID） */
  id: string;
  /** ページ名 */
  name: string;
  /** 配置されたNodeのマップ */
  nodes: Record<string, Node>;
  /** ルートノードのIDリスト */
  rootNodeIds: string[];
  /** 作成日時 */
  createdAt: string;
  /** 更新日時 */
  updatedAt: string;
}
