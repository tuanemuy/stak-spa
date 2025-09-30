import type { ComponentType } from "react";
import type { z } from "zod";

/**
 * Element定義（エレメントの型定義）
 */
export interface ElementDefinition<TProps = unknown> {
  /** エレメントの一意な識別子 */
  type: string;
  /** 表示用の名称 */
  name: string;
  /** カテゴリ分類 */
  category: string;
  /** プロパティのZodスキーマ */
  propsSchema: z.ZodType<TProps>;
  /** デフォルトのプロパティ値 */
  defaultProps: TProps;
  /** プロパティ編集フォームの定義 */
  formDefinition: FormDefinition;
  /** プレビュー表示用のReactコンポーネント（動的import） */
  renderComponent: () => Promise<{ default: ComponentType<TProps> }>;
  /** パレット表示用のアイコン（オプション） */
  icon?: string;
  /** 子要素を持てるかどうか */
  allowChildren: boolean;
}

/**
 * プロパティ編集フォームの定義
 */
export interface FormDefinition {
  fields: FormField[];
}

/**
 * フォームフィールドの定義
 */
export type FormField =
  | TextFormField
  | TextareaFormField
  | NumberFormField
  | SelectFormField
  | ColorFormField
  | CheckboxFormField
  | SizeFormField
  | SpacingFormField
  | ToggleGroupFormField;

/**
 * フォームフィールドの共通プロパティ
 */
interface BaseFormField {
  name: string;
  label: string;
  /**
   * このフィールドをレスポンシブ対応にするかどうか
   * - true: ブレークポイントごとに異なる値を設定可能
   * - false: 全ブレークポイントで共通の値を使用（デフォルト）
   */
  responsive?: boolean;
  /**
   * フィールドを表示する条件を判定する関数
   * - 現在のpropsを受け取り、表示すべき場合はtrue、非表示の場合はfalseを返す
   * - 未定義の場合は常に表示
   */
  showIf?: (props: unknown) => boolean;
}

/**
 * テキスト入力フィールド
 */
export interface TextFormField extends BaseFormField {
  type: "text";
  /** プレースホルダーテキスト */
  placeholder?: string;
}

/**
 * テキストエリアフィールド
 */
export interface TextareaFormField extends BaseFormField {
  type: "textarea";
  /** プレースホルダーテキスト */
  placeholder?: string;
  /** 表示行数（デフォルト: 4） */
  rows?: number;
}

/**
 * 数値入力フィールド
 */
export interface NumberFormField extends BaseFormField {
  type: "number";
  /** 最小値制約 */
  min?: number;
  /** 最大値制約 */
  max?: number;
  /** ステップ値（増減単位） */
  step?: number;
}

/**
 * セレクトフィールド
 */
export interface SelectFormField extends BaseFormField {
  type: "select";
  /** 選択肢リスト（必須） */
  options: Array<{ value: string; label: string }>;
}

/**
 * カラーピッカーフィールド
 */
export interface ColorFormField extends BaseFormField {
  type: "color";
}

/**
 * チェックボックスフィールド
 */
export interface CheckboxFormField extends BaseFormField {
  type: "checkbox";
}

/**
 * サイズ入力フィールド（数値 + 単位 + プリセット）
 */
export interface SizeFormField extends BaseFormField {
  type: "size";
  /** デフォルト単位（例: "px", "rem", "%"） */
  defaultUnit?: string;
  /** 選択可能な単位リスト（例: ["px", "rem", "em", "%", "vh", "vw", "auto"]） */
  units?: string[];
  /** プリセット値（例: [{ label: "Auto", value: "auto" }]） */
  presets?: Array<{ label: string; value: string }>;
  /** 最小値 */
  min?: number;
  /** 最大値 */
  max?: number;
  /** ステップ値（増減単位） */
  step?: number;
  /** スライダー表示の有無（将来実装） */
  showSlider?: boolean;
}

/**
 * スペーシング入力フィールド（4方向の余白設定）
 */
export interface SpacingFormField extends BaseFormField {
  type: "spacing";
  /** デフォルト単位（例: "rem", "px"） */
  defaultUnit?: string;
  /** 選択可能な単位リスト */
  units?: string[];
  /** 個別設定を許可するか（デフォルト: true） */
  allowIndividual?: boolean;
}

/**
 * トグルグループフィールド（アイコンベースの選択）
 */
export interface ToggleGroupFormField extends BaseFormField {
  type: "toggle-group";
  /** 選択肢リスト（必須） */
  options: Array<{
    /** 設定値 */
    value: string;
    /** アイコン名（Lucide Reactのアイコン名） */
    icon: string;
    /** ツールチップテキスト */
    tooltip?: string;
  }>;
}
