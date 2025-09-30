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
  | CheckboxFormField;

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
}

/**
 * テキスト入力フィールド
 */
export interface TextFormField extends BaseFormField {
  type: "text";
  placeholder?: string;
}

/**
 * テキストエリアフィールド
 */
export interface TextareaFormField extends BaseFormField {
  type: "textarea";
  placeholder?: string;
  rows?: number;
}

/**
 * 数値入力フィールド
 */
export interface NumberFormField extends BaseFormField {
  type: "number";
  min?: number;
  max?: number;
  step?: number;
}

/**
 * セレクトフィールド
 */
export interface SelectFormField extends BaseFormField {
  type: "select";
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
