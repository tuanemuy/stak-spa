"use client";

import { useDroppable } from "@dnd-kit/core";

interface DropIndicatorProps {
  parentId: string | null;
  index: number;
  position: "before" | "after";
}

/**
 * ノード間のドロップインジケーター
 * 兄弟ノードの間に挿入できる位置を視覚化
 */
export const DropIndicator = ({
  parentId,
  index,
  position,
}: DropIndicatorProps) => {
  const { setNodeRef, isOver } = useDroppable({
    id: `drop-indicator-${parentId ?? "root"}-${index}-${position}`,
    data: {
      parentId,
      index,
    },
  });

  return (
    <div
      ref={setNodeRef}
      className={`h-1 w-full transition-all ${
        isOver ? "h-2 bg-primary/50" : "bg-transparent"
      }`}
    />
  );
};
