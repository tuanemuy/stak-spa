import type { FC } from "react";
import type { TextProps } from "@/lib/builder/elements/text";

export const TextElement: FC<TextProps> = ({
  content,
  fontSize,
  fontWeight,
  lineHeight,
  textAlign,
  color,
  padding,
  margin,
}) => {
  const isEmpty = !content || content.trim() === "";

  return (
    <p
      style={{
        fontSize,
        fontWeight,
        lineHeight,
        textAlign,
        color: isEmpty ? "#94a3b8" : color,
        padding,
        margin,
        whiteSpace: "pre-wrap",
        fontStyle: isEmpty ? "italic" : "normal",
        opacity: isEmpty ? 0.6 : 1,
        minHeight: isEmpty ? "1.5em" : undefined,
      }}
    >
      {isEmpty ? "テキストを入力してください" : content}
    </p>
  );
};
