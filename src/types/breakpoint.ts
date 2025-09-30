/**
 * ブレークポイント定義
 */
export interface Breakpoint {
  /** ブレークポイント名（一意な識別子） */
  name: string;
  /** 表示用ラベル */
  label: string;
  /** 最小幅（px、nullの場合は0） */
  minWidth: number | null;
  /** 最大幅（px、nullの場合は無限大） */
  maxWidth: number | null;
  /** 優先順位（昇順、小さいほど優先度が高い） */
  order: number;
  /** UI表示用のアイコン（オプション） */
  icon?: string;
}
