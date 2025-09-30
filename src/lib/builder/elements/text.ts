import { z } from "zod";
import type { ElementDefinition } from "@/types";

/**
 * Textエレメントのプロパティスキーマ
 */
const textPropsSchema = z.object({
  // コンテンツ
  content: z.string().default("テキストを入力してください"),

  // タイポグラフィ
  fontSize: z.string().default("1rem"),
  fontWeight: z.enum(["300", "400", "500", "600", "700", "800"]).default("400"),
  lineHeight: z.string().default("1.5"),
  textAlign: z.enum(["left", "center", "right", "justify"]).default("left"),
  color: z.string().default("#000000"),

  // スペーシング
  padding: z.string().default("0"),
  margin: z.string().default("0"),
});

export type TextProps = z.infer<typeof textPropsSchema>;

/**
 * Textエレメント定義
 */
export const textElement: ElementDefinition<TextProps> = {
  type: "text",
  name: "テキスト",
  category: "basic",
  propsSchema: textPropsSchema,
  defaultProps: textPropsSchema.parse({}),
  allowChildren: false,
  renderComponent: () =>
    import("@/components/elements/TextElement").then((m) => ({
      default: m.TextElement,
    })),
  formDefinition: {
    fields: [
      // コンテンツ
      {
        type: "textarea",
        name: "content",
        label: "テキスト内容",
        rows: 4,
        responsive: false,
        placeholder: "テキストを入力してください",
      },

      // タイポグラフィ設定
      {
        type: "size",
        name: "fontSize",
        label: "フォントサイズ",
        responsive: true,
        defaultUnit: "rem",
        units: ["px", "rem", "em"],
        min: 0,
      },
      {
        type: "select",
        name: "fontWeight",
        label: "フォントの太さ",
        responsive: false,
        options: [
          { value: "300", label: "Light（300）" },
          { value: "400", label: "Normal（400）" },
          { value: "500", label: "Medium（500）" },
          { value: "600", label: "Semi Bold（600）" },
          { value: "700", label: "Bold（700）" },
          { value: "800", label: "Extra Bold（800）" },
        ],
      },
      {
        type: "size",
        name: "lineHeight",
        label: "行の高さ",
        responsive: true,
        defaultUnit: "unitless",
        units: ["unitless"],
        presets: [{ label: "Normal", value: "normal" }],
        min: 0,
        step: 0.1,
      },
      {
        type: "toggle-group",
        name: "textAlign",
        label: "テキストの配置",
        responsive: true,
        options: [
          { value: "left", icon: "AlignLeft", tooltip: "左揃え" },
          { value: "center", icon: "AlignCenter", tooltip: "中央揃え" },
          { value: "right", icon: "AlignRight", tooltip: "右揃え" },
          { value: "justify", icon: "AlignJustify", tooltip: "両端揃え" },
        ],
      },
      {
        type: "color",
        name: "color",
        label: "テキスト色",
        responsive: false,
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
    ],
  },
  icon: "📝",
};
