import type { FC, ReactNode } from "react";
import type { ContainerProps } from "@/lib/builder/elements/container";

interface ContainerElementProps extends ContainerProps {
  children?: ReactNode;
}

export const ContainerElement: FC<ContainerElementProps> = ({
  display,
  flexDirection,
  justifyContent,
  alignItems,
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

  return (
    <div
      style={{
        display,
        flexDirection: display === "flex" ? flexDirection : undefined,
        justifyContent:
          display === "flex" ? justifyContentMap[justifyContent] : undefined,
        alignItems: display === "flex" ? alignItemsMap[alignItems] : undefined,
        gap: display === "flex" || display === "grid" ? gap : undefined,
        width,
        height,
        minHeight,
        padding,
        margin,
        backgroundColor,
        borderWidth,
        borderColor,
        borderStyle: borderWidth !== "0" ? "solid" : undefined,
        borderRadius,
      }}
    >
      {children}
    </div>
  );
};
