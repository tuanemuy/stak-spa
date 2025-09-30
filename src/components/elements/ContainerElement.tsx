import { type FC, type ReactNode, Children } from "react";
import type { ContainerProps } from "@/lib/builder/elements/container";

interface ContainerElementProps extends ContainerProps {
  children?: ReactNode;
}

export const ContainerElement: FC<ContainerElementProps> = ({
  display,
  flexDirection,
  justifyContent,
  alignItems,
  gridTemplateColumns,
  gap,
  width,
  height,
  minHeight,
  padding,
  margin,
  backgroundColor,
  borderWidth,
  borderColor,
  borderRadius,
  children,
}) => {
  const justifyContentMap = {
    start: "flex-start",
    center: "center",
    end: "flex-end",
    between: "space-between",
    around: "space-around",
    evenly: "space-evenly",
  };

  const alignItemsMap = {
    start: "flex-start",
    center: "center",
    end: "flex-end",
    stretch: "stretch",
  };

  const isEmpty = !children || Children.count(children) === 0;

  return (
    <div
      style={{
        display,
        flexDirection: display === "flex" ? flexDirection : undefined,
        justifyContent:
          display === "flex" ? justifyContentMap[justifyContent] : undefined,
        alignItems: display === "flex" ? alignItemsMap[alignItems] : undefined,
        gridTemplateColumns:
          display === "grid"
            ? `repeat(${gridTemplateColumns}, 1fr)`
            : undefined,
        gap: display === "flex" || display === "grid" ? gap : undefined,
        width,
        height,
        minHeight: isEmpty ? "80px" : minHeight,
        padding,
        margin,
        backgroundColor,
        borderWidth,
        borderColor,
        borderStyle: borderWidth !== "0" ? "solid" : undefined,
        borderRadius,
        position: "relative",
      }}
    >
      {isEmpty ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#94a3b8",
            fontSize: "0.875rem",
            fontStyle: "italic",
            pointerEvents: "none",
            border: "2px dashed #cbd5e1",
            borderRadius: borderRadius || "4px",
            backgroundColor: "#f8fafc",
          }}
        >
          エレメントをドロップ
        </div>
      ) : (
        children
      )}
    </div>
  );
};
