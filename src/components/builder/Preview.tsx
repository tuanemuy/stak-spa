"use client";

import { useDraggable, useDroppable } from "@dnd-kit/core";
import { memo, Suspense, useMemo } from "react";
import { DropIndicator } from "@/components/builder/DropIndicator";
import { IframePreview } from "@/components/builder/IframePreview";
import { Button } from "@/components/ui/button";
import { defaultBreakpoints } from "@/lib/builder/breakpoints/config";
import { resolveNodeProps } from "@/lib/builder/breakpoints/resolver";
import {
  getElement,
  getElementComponent,
} from "@/lib/builder/elements/registry";
import { getRootNodeIds } from "@/lib/builder/nodes/tree";
import { useBuilderStore } from "@/lib/builder/store/useBuilderStore";
import type { Node } from "@/types";

export const Preview = () => {
  const nodes = useBuilderStore((state) => state.nodes);
  const currentBreakpoint = useBuilderStore((state) => state.currentBreakpoint);
  const selectedNodeId = useBuilderStore((state) => state.selectedNodeId);
  const selectNode = useBuilderStore((state) => state.selectNode);
  const setBreakpoint = useBuilderStore((state) => state.setBreakpoint);

  // getRootNodeIds()の結果をメモ化して無限ループを防ぐ
  const rootNodeIds = useMemo(() => getRootNodeIds(nodes), [nodes]);

  // 現在のブレークポイント情報を取得
  const currentBp = useMemo(
    () => defaultBreakpoints.find((bp) => bp.name === currentBreakpoint),
    [currentBreakpoint],
  );

  // プレビューの幅を計算
  const previewWidth = useMemo(() => {
    if (!currentBp) return "100%";
    if (currentBp.maxWidth) return `${currentBp.maxWidth}px`;
    return "100%";
  }, [currentBp]);

  const { setNodeRef } = useDroppable({
    id: "preview-root",
    data: {
      parentId: null,
      index: rootNodeIds.length,
    },
  });

  return (
    <div className="flex h-full flex-col bg-muted/30">
      {/* ブレークポイント切り替えツールバー */}
      <div className="flex items-center justify-center gap-2 border-b bg-background p-2">
        {defaultBreakpoints.map((bp) => (
          <Button
            key={bp.name}
            variant={currentBreakpoint === bp.name ? "default" : "outline"}
            size="sm"
            onClick={() => setBreakpoint(bp.name)}
            className="gap-1"
          >
            <span>{bp.icon}</span>
            <span>{bp.label}</span>
            {bp.maxWidth && (
              <span className="text-xs opacity-70">({bp.maxWidth}px)</span>
            )}
          </Button>
        ))}
      </div>

      {/* プレビューエリア（スクロール可能） */}
      <div className="flex-1 overflow-y-auto">
        <div className="flex h-full items-start justify-center p-4">
          {/* プレビューコンテナ（ブレークポイントに応じて幅が変わる） */}
          <div
            className="h-full w-full shadow-lg"
            style={{ maxWidth: previewWidth }}
          >
            <IframePreview width={previewWidth}>
              <section
                ref={setNodeRef}
                className="min-h-full w-full bg-white"
                aria-label="プレビューエリア"
                onClick={(e) => {
                  // 背景クリック時は選択解除
                  if (e.target === e.currentTarget) {
                    selectNode(null);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    selectNode(null);
                  }
                }}
              >
                <div className="p-4">
                  {rootNodeIds.length === 0 ? (
                    <div
                      className="flex h-full min-h-[400px] items-center justify-center"
                      style={{ color: "#666" }}
                    >
                      エレメントをドラッグ&ドロップして追加してください
                    </div>
                  ) : (
                    rootNodeIds.map((nodeId, index) => (
                      <div key={nodeId}>
                        <DropIndicator
                          parentId={null}
                          index={index}
                          position="before"
                        />
                        <PreviewNode
                          nodeId={nodeId}
                          nodes={nodes}
                          currentBreakpoint={currentBreakpoint}
                          selectedNodeId={selectedNodeId}
                          onSelect={selectNode}
                        />
                        {index === rootNodeIds.length - 1 && (
                          <DropIndicator
                            parentId={null}
                            index={index + 1}
                            position="after"
                          />
                        )}
                      </div>
                    ))
                  )}
                </div>
              </section>
            </IframePreview>
          </div>
        </div>
      </div>
    </div>
  );
};

interface PreviewNodeProps {
  nodeId: string;
  nodes: Map<string, Node>;
  currentBreakpoint: string;
  selectedNodeId: string | null;
  onSelect: (nodeId: string) => void;
}

const PreviewNode = memo(
  ({
    nodeId,
    nodes,
    currentBreakpoint,
    selectedNodeId,
    onSelect,
  }: PreviewNodeProps) => {
    const node = nodes.get(nodeId);
    const element = node ? getElement(node.elementType) : undefined;

    // ドラッグ機能を追加
    const {
      attributes,
      listeners,
      setNodeRef: setDragRef,
      isDragging,
    } = useDraggable({
      id: `node-${nodeId}`,
      data: {
        type: "node",
        nodeId,
      },
    });

    // ドロップ機能（子要素を持てる場合のみ、かつ自分自身をドラッグ中でない場合のみ）
    const { setNodeRef: setDropRef, isOver } = useDroppable({
      id: `node-drop-${nodeId}`,
      data: {
        parentId: nodeId,
        index: node?.children.length || 0,
      },
      disabled: !element?.allowChildren || isDragging,
    });

    // propsの解決をメモ化
    const props = useMemo(() => {
      if (!node) return {};
      return resolveNodeProps(node, currentBreakpoint, defaultBreakpoints);
    }, [node, currentBreakpoint]);

    // コンポーネントの取得をキャッシュから
    const Component = useMemo(() => {
      if (!node) return null;
      return getElementComponent(node.elementType);
    }, [node]);

    if (!node) return null;
    if (!element) return null;
    if (!Component) return null;

    const isSelected = selectedNodeId === nodeId;

    return (
      // biome-ignore lint/a11y/useSemanticElements: This is a drag-and-drop container that needs flexible styling
      <div
        ref={(el) => {
          if (el) {
            setDragRef(el);
            if (element.allowChildren) {
              setDropRef(el);
            }
          }
        }}
        {...listeners}
        {...attributes}
        className="relative w-full transition-all"
        style={{
          outline: isSelected ? "2px solid #0066ff" : "none",
          outlineOffset: isSelected ? "2px" : "0",
          backgroundColor: isOver ? "rgba(0, 102, 255, 0.1)" : "transparent",
          opacity: isDragging ? 0.5 : 1,
          cursor: "pointer",
        }}
        role="button"
        tabIndex={0}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(nodeId);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            e.stopPropagation();
            onSelect(nodeId);
          }
        }}
      >
        <Suspense
          fallback={
            <div className="p-4 text-muted-foreground">読み込み中...</div>
          }
        >
          {/* biome-ignore lint/suspicious/noExplicitAny: Element components have dynamic props */}
          <Component {...(props as any)}>
            {element.allowChildren &&
              node.children.map((childId, index) => (
                <div key={childId}>
                  <DropIndicator
                    parentId={nodeId}
                    index={index}
                    position="before"
                  />
                  <PreviewNode
                    nodeId={childId}
                    nodes={nodes}
                    currentBreakpoint={currentBreakpoint}
                    selectedNodeId={selectedNodeId}
                    onSelect={onSelect}
                  />
                  {index === node.children.length - 1 && (
                    <DropIndicator
                      parentId={nodeId}
                      index={index + 1}
                      position="after"
                    />
                  )}
                </div>
              ))}
          </Component>
        </Suspense>
      </div>
    );
  },
  (prevProps, nextProps) => {
    // カスタム比較関数で不要な再レンダリングを防ぐ
    const prevNode = prevProps.nodes.get(prevProps.nodeId);
    const nextNode = nextProps.nodes.get(nextProps.nodeId);

    // 深い比較: ノードの内容が実際に変わったかチェック
    const nodeChanged =
      prevNode !== nextNode ||
      prevNode?.children.join(",") !== nextNode?.children.join(",") ||
      JSON.stringify(prevNode?.props) !== JSON.stringify(nextNode?.props);

    return (
      prevProps.nodeId === nextProps.nodeId &&
      prevProps.currentBreakpoint === nextProps.currentBreakpoint &&
      prevProps.selectedNodeId === nextProps.selectedNodeId &&
      !nodeChanged
    );
  },
);
