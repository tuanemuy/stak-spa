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
  gridTemplateColumns: z.number().min(1).max(12).default(3),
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
      // レイアウト設定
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
        label: "Flex方向",
        responsive: true,
        options: [
          { value: "row", label: "横（Row）" },
          { value: "column", label: "縦（Column）" },
        ],
        showIf: (props: unknown) =>
          (props as ContainerProps).display === "flex",
      },
      {
        type: "select",
        name: "justifyContent",
        label: "主軸の配置",
        responsive: true,
        options: [
          { value: "start", label: "開始（Start）" },
          { value: "center", label: "中央（Center）" },
          { value: "end", label: "終了（End）" },
          { value: "between", label: "間隔（Between）" },
          { value: "around", label: "周囲（Around）" },
          { value: "evenly", label: "均等（Evenly）" },
        ],
        showIf: (props: unknown) =>
          (props as ContainerProps).display === "flex",
      },
      {
        type: "select",
        name: "alignItems",
        label: "交差軸の配置",
        responsive: true,
        options: [
          { value: "start", label: "開始（Start）" },
          { value: "center", label: "中央（Center）" },
          { value: "end", label: "終了（End）" },
          { value: "stretch", label: "伸縮（Stretch）" },
        ],
        showIf: (props: unknown) =>
          (props as ContainerProps).display === "flex",
      },
      {
        type: "number",
        name: "gridTemplateColumns",
        label: "カラム数",
        responsive: true,
        min: 1,
        max: 12,
        step: 1,
        showIf: (props: unknown) =>
          (props as ContainerProps).display === "grid",
      },
      {
        type: "size",
        name: "gap",
        label: "要素間の間隔",
        responsive: true,
        defaultUnit: "rem",
        units: ["px", "rem", "em"],
        min: 0,
        showIf: (props: unknown) =>
          (props as ContainerProps).display === "flex" ||
          (props as ContainerProps).display === "grid",
      },

      // サイズ設定
      {
        type: "size",
        name: "width",
        label: "幅",
        responsive: true,
        defaultUnit: "%",
        units: ["px", "rem", "%", "vw"],
        presets: [
          { label: "Auto", value: "auto" },
          { label: "Full", value: "100%" },
        ],
        min: 0,
      },
      {
        type: "size",
        name: "height",
        label: "高さ",
        responsive: true,
        defaultUnit: "px",
        units: ["px", "rem", "%", "vh"],
        presets: [{ label: "Auto", value: "auto" }],
        min: 0,
      },
      {
        type: "size",
        name: "minHeight",
        label: "最小高さ",
        responsive: true,
        defaultUnit: "px",
        units: ["px", "rem", "vh"],
        min: 0,
      },

      // スペーシング設定
      {
        type: "spacing",
        name: "padding",
        label: "内側の余白",
        responsive: true,
        defaultUnit: "rem",
        units: ["px", "rem", "em"],
        allowIndividual: true,
      },
      {
        type: "spacing",
        name: "margin",
        label: "外側の余白",
        responsive: true,
        defaultUnit: "rem",
        units: ["px", "rem", "em"],
        allowIndividual: true,
      },

      // 装飾設定
      {
        type: "color",
        name: "backgroundColor",
        label: "背景色",
        responsive: false,
      },
      {
        type: "size",
        name: "borderWidth",
        label: "ボーダー幅",
        responsive: true,
        defaultUnit: "px",
        units: ["px"],
        min: 0,
        max: 20,
      },
      {
        type: "color",
        name: "borderColor",
        label: "ボーダー色",
        responsive: false,
      },
      {
        type: "size",
        name: "borderRadius",
        label: "角丸",
        responsive: true,
        defaultUnit: "px",
        units: ["px", "rem", "%"],
        min: 0,
      },
    ],
  },
  icon: "📦",
};
