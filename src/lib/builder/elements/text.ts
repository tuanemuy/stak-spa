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
      {
        type: "textarea",
        name: "content",
        label: "テキスト",
        rows: 4,
        responsive: false,
      },
      {
        type: "text",
        name: "fontSize",
        label: "フォントサイズ",
        responsive: true,
      },
      {
        type: "select",
        name: "fontWeight",
        label: "太さ",
        responsive: false,
        options: [
          { value: "300", label: "Light" },
          { value: "400", label: "Normal" },
          { value: "500", label: "Medium" },
          { value: "600", label: "Semi Bold" },
          { value: "700", label: "Bold" },
          { value: "800", label: "Extra Bold" },
        ],
      },
      { type: "text", name: "lineHeight", label: "行高", responsive: true },
      {
        type: "select",
        name: "textAlign",
        label: "揃え",
        responsive: true,
        options: [
          { value: "left", label: "左揃え" },
          { value: "center", label: "中央揃え" },
          { value: "right", label: "右揃え" },
          { value: "justify", label: "両端揃え" },
        ],
      },
      { type: "color", name: "color", label: "テキスト色", responsive: false },
      { type: "text", name: "padding", label: "パディング", responsive: true },
      { type: "text", name: "margin", label: "マージン", responsive: true },
    ],
  },
  icon: "📝",
};
