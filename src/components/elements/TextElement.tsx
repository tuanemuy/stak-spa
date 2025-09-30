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
  return (
    <p
      style={{
        fontSize,
        fontWeight,
        lineHeight,
        textAlign,
        color,
        padding,
        margin,
        whiteSpace: "pre-wrap",
      }}
    >
      {content}
    </p>
  );
};
