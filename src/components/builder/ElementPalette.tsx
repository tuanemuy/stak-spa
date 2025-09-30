"use client";

import { useDraggable } from "@dnd-kit/core";
import { useMemo } from "react";
import { getAllElements } from "@/lib/builder/elements/registry";
import type { ElementDefinition } from "@/types";

export const ElementPalette = () => {
  const elements = getAllElements();

  // カテゴリごとにグループ化をメモ化
  const elementsByCategory = useMemo(() => {
    const categories = Array.from(
      new Set(elements.map((el) => el.category)),
    ).sort();

    return categories.map((category) => ({
      category,
      elements: elements.filter((el) => el.category === category),
    }));
  }, [elements]);

  return (
    <div className="h-full overflow-y-auto border-r bg-background p-4">
      <h2 className="mb-4 text-lg font-bold">エレメント</h2>

      {elementsByCategory.map(({ category, elements }) => (
        <div key={category} className="mb-6">
          <h3 className="mb-2 text-sm font-semibold uppercase text-muted-foreground">
            {category}
          </h3>
          <div className="space-y-2">
            {elements.map((element) => (
              <DraggableElement key={element.type} element={element} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

interface DraggableElementProps {
  element: ElementDefinition;
}

const DraggableElement = ({ element }: DraggableElementProps) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `element-${element.type}`,
    data: {
      type: "element",
      elementType: element.type,
    },
  });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={`rounded-md border bg-card p-3 hover:border-primary ${
        isDragging ? "opacity-50" : ""
      }`}
      style={{
        cursor: isDragging ? "grabbing" : "grab",
      }}
    >
      <div className="flex items-center gap-2">
        {element.icon && <span className="text-xl">{element.icon}</span>}
        <span className="text-sm font-medium">{element.name}</span>
      </div>
    </div>
  );
};
