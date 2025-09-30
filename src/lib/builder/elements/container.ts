import { z } from "zod";
import type { ElementDefinition } from "@/types";

/**
 * Containerエレメントのプロパティスキーマ
 */
const containerPropsSchema = z.object({
  // レイアウト
  display: z.enum(["block", "flex", "grid"]).default("flex"),
  flexDirection: z.enum(["row", "column"]).default("column"),
  justifyContent: z
    .enum(["start", "center", "end", "between", "around", "evenly"])
    .default("start"),
  alignItems: z.enum(["start", "center", "end", "stretch"]).default("stretch"),
  gap: z.string().default("1rem"),

  // サイズ
  width: z.string().default("100%"),
  height: z.string().default("auto"),
  minHeight: z.string().default("0"),

  // スペーシング
  padding: z.string().default("1rem"),
  margin: z.string().default("0"),

  // 背景
  backgroundColor: z.string().default("transparent"),

  // ボーダー
  borderWidth: z.string().default("0"),
  borderColor: z.string().default("#e5e7eb"),
  borderRadius: z.string().default("0"),
});

export type ContainerProps = z.infer<typeof containerPropsSchema>;

/**
 * Containerエレメント定義
 */
export const containerElement: ElementDefinition<ContainerProps> = {
  type: "container",
  name: "コンテナ",
  category: "layout",
  propsSchema: containerPropsSchema,
  defaultProps: containerPropsSchema.parse({}),
  allowChildren: true,
  renderComponent: () =>
    import("@/components/elements/ContainerElement").then((m) => ({
      default: m.ContainerElement,
    })),
  formDefinition: {
    fields: [
      {
        type: "select",
        name: "display",
        label: "Display",
        responsive: false,
        options: [
          { value: "block", label: "Block" },
          { value: "flex", label: "Flex" },
          { value: "grid", label: "Grid" },
        ],
      },
      {
        type: "select",
        name: "flexDirection",
        label: "方向",
        responsive: true,
        options: [
          { value: "row", label: "横" },
          { value: "column", label: "縦" },
        ],
      },
      {
        type: "select",
        name: "justifyContent",
        label: "主軸揃え",
        responsive: true,
        options: [
          { value: "start", label: "開始" },
          { value: "center", label: "中央" },
          { value: "end", label: "終了" },
          { value: "between", label: "間隔" },
          { value: "around", label: "周囲" },
          { value: "evenly", label: "均等" },
        ],
      },
      {
        type: "select",
        name: "alignItems",
        label: "交差軸揃え",
        responsive: true,
        options: [
          { value: "start", label: "開始" },
          { value: "center", label: "中央" },
          { value: "end", label: "終了" },
          { value: "stretch", label: "伸縮" },
        ],
      },
      { type: "text", name: "gap", label: "間隔", responsive: true },
      { type: "text", name: "width", label: "幅", responsive: true },
      { type: "text", name: "height", label: "高さ", responsive: true },
      { type: "text", name: "minHeight", label: "最小高さ", responsive: true },
      { type: "text", name: "padding", label: "パディング", responsive: true },
      { type: "text", name: "margin", label: "マージン", responsive: true },
      {
        type: "color",
        name: "backgroundColor",
        label: "背景色",
        responsive: false,
      },
      {
        type: "text",
        name: "borderWidth",
        label: "ボーダー幅",
        responsive: true,
      },
      {
        type: "color",
        name: "borderColor",
        label: "ボーダー色",
        responsive: false,
      },
      { type: "text", name: "borderRadius", label: "角丸", responsive: true },
    ],
  },
  icon: "📦",
};
