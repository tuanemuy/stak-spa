"use client";

import { DndContext, type DragEndEvent, DragOverlay } from "@dnd-kit/core";
import { useEffect, useState } from "react";
import { ElementPalette } from "@/components/builder/ElementPalette";
import { Preview } from "@/components/builder/Preview";
import { PropertyEditor } from "@/components/builder/PropertyEditor";
import { getElement } from "@/lib/builder/elements/registry";
import { useBuilderStore } from "@/lib/builder/store/useBuilderStore";
import type { DraggableElement, DraggableNode } from "@/types";

export default function EditorPage() {
  const { addNode, moveNode, nodes } = useBuilderStore();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeData, setActiveData] = useState<
    DraggableElement | DraggableNode | null
  >(null);
  const [mounted, setMounted] = useState(false);

  // クライアントサイドでのみマウント（ハイドレーションエラー回避）
  useEffect(() => {
    setMounted(true);
  }, []);

  const handleDragStart = (event: DragEndEvent) => {
    setActiveId(event.active.id.toString());
    setActiveData(
      event.active.data.current as DraggableElement | DraggableNode | null,
    );
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) {
      setActiveId(null);
      return;
    }

    const activeData = active.data.current as
      | DraggableElement
      | DraggableNode
      | undefined;
    const overData = over.data.current as
      | { parentId: string | null; index: number }
      | undefined;

    if (!activeData || !overData) {
      setActiveId(null);
      return;
    }

    // Elementパレットからのドラッグ → 新規ノード作成
    if (activeData.type === "element") {
      addNode(activeData.elementType, overData.index, overData.parentId);
    }
    // 既存ノードのドラッグ → ノード移動
    else if (activeData.type === "node") {
      moveNode(activeData.nodeId, overData.parentId, overData.index);
    }

    setActiveId(null);
    setActiveData(null);
  };

  const handleDragCancel = () => {
    setActiveId(null);
    setActiveData(null);
  };

  // SSR時は基本的なレイアウトのみ表示
  if (!mounted) {
    return (
      <div className="flex h-screen">
        {/* 左サイドパネル：エレメントパレット */}
        <aside className="w-64 flex-shrink-0 border-r bg-background" />

        {/* 中央パネル：プレビュー */}
        <main className="flex-1 bg-muted/30" />

        {/* 右サイドパネル：プロパティエディタ */}
        <aside className="w-80 flex-shrink-0 border-l bg-background" />
      </div>
    );
  }

  return (
    <DndContext
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div className="flex h-screen">
        {/* 左サイドパネル：エレメントパレット */}
        <aside className="w-64 flex-shrink-0">
          <ElementPalette />
        </aside>

        {/* 中央パネル：プレビュー */}
        <main className="flex-1">
          <Preview />
        </main>

        {/* 右サイドパネル：プロパティエディタ */}
        <aside className="w-80 flex-shrink-0">
          <PropertyEditor />
        </aside>
      </div>

      <DragOverlay>
        {activeId && activeData ? (
          <div className="rounded-md border-2 border-primary bg-card p-3 shadow-xl opacity-90">
            {activeData.type === "element" ? (
              <div className="flex items-center gap-2">
                {getElement(activeData.elementType)?.icon && (
                  <span className="text-xl">
                    {getElement(activeData.elementType)?.icon}
                  </span>
                )}
                <span className="text-sm font-medium">
                  {getElement(activeData.elementType)?.name}
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                {(() => {
                  const node = nodes.get(activeData.nodeId);
                  const element = node ? getElement(node.elementType) : null;
                  return (
                    <>
                      {element?.icon && (
                        <span className="text-xl">{element.icon}</span>
                      )}
                      <span className="text-sm font-medium">
                        {element?.name ?? "ノード"}を移動中
                      </span>
                    </>
                  );
                })()}
              </div>
            )}
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
