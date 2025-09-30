"use client";

import { useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { resolvePropValue } from "@/lib/builder/breakpoints/prop-resolver";
import { getElement } from "@/lib/builder/elements/registry";
import { useBuilderStore } from "@/lib/builder/store/useBuilderStore";
import type { FormField, Node } from "@/types";

export const PropertyEditor = () => {
  const selectedNode = useBuilderStore((state) =>
    state.selectedNodeId ? state.nodes.get(state.selectedNodeId) : null,
  );
  const currentBreakpoint = useBuilderStore((state) => state.currentBreakpoint);
  const updateNodeProps = useBuilderStore((state) => state.updateNodeProps);
  const deleteNode = useBuilderStore((state) => state.deleteNode);
  const duplicateNode = useBuilderStore((state) => state.duplicateNode);

  if (!selectedNode) {
    return (
      <div className="flex h-full items-center justify-center border-l bg-background p-4">
        <p className="text-muted-foreground">ノードを選択してください</p>
      </div>
    );
  }

  const element = getElement(selectedNode.elementType);

  if (!element) {
    return (
      <div className="flex h-full items-center justify-center border-l bg-background p-4">
        <p className="text-destructive">エレメントが見つかりません</p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-y-auto border-l bg-background">
      <div className="border-b p-4">
        <h2 className="text-lg font-bold">{element.name}</h2>
        <p className="text-sm text-muted-foreground">ID: {selectedNode.id}</p>
      </div>

      <div className="flex-1 p-4">
        <PropertyForm
          node={selectedNode}
          element={element}
          currentBreakpoint={currentBreakpoint}
          onUpdate={updateNodeProps}
        />
      </div>

      <div className="space-y-2 border-t p-4">
        <Button
          variant="outline"
          className="w-full"
          onClick={() => duplicateNode(selectedNode.id)}
        >
          複製
        </Button>
        <Button
          variant="destructive"
          className="w-full"
          onClick={() => deleteNode(selectedNode.id)}
        >
          削除
        </Button>
      </div>
    </div>
  );
};

interface PropertyFormProps {
  node: Node;
  element: ReturnType<typeof getElement>;
  currentBreakpoint: string;
  onUpdate: (
    nodeId: string,
    propName: string,
    value: unknown,
    breakpoint?: string,
  ) => void;
}

const PropertyForm = ({
  node,
  element,
  currentBreakpoint,
  onUpdate,
}: PropertyFormProps) => {
  const handleChange = useCallback(
    (field: FormField, value: unknown) => {
      // Responsiveフィールドの場合はbreakpointを渡す
      const breakpoint = field.responsive ? currentBreakpoint : undefined;
      onUpdate(node.id, field.name, value, breakpoint);
    },
    [node.id, currentBreakpoint, onUpdate],
  );

  // フィールドごとに現在の値を取得するヘルパー関数
  // resolverと同じフォールバック戦略を使用
  const getCurrentValue = (field: FormField): unknown => {
    if (!element) return undefined;

    const propValue = node.props[field.name];
    const defaultValue = (element.defaultProps as Record<string, unknown>)[
      field.name
    ];

    // resolvePropValueを使用して継承チェーンを正しく辿る
    return resolvePropValue(
      propValue,
      currentBreakpoint,
      undefined,
      defaultValue,
    );
  };

  // 値の継承元を取得（デバッグ・UX向上のため）
  const getValueSource = (field: FormField): string | null => {
    if (!element) return null;

    const propValue = node.props[field.name];

    if (!propValue) return "デフォルト";
    if (propValue.type === "static") return "共通";

    // Responsiveの場合、どのブレークポイントから継承しているか
    if (propValue.values[currentBreakpoint] !== undefined) {
      return null; // 現在のブレークポイントで設定済み
    }

    // 継承チェーンを辿って見つける
    const breakpoints = [
      { name: "mobile", label: "モバイル", order: 0 },
      { name: "tablet", label: "タブレット", order: 1 },
      { name: "desktop", label: "デスクトップ", order: 2 },
    ];

    const currentBp = breakpoints.find((bp) => bp.name === currentBreakpoint);
    if (!currentBp) return "デフォルト";

    for (let i = currentBp.order - 1; i >= 0; i--) {
      const bp = breakpoints[i];
      if (propValue.values[bp.name] !== undefined) {
        return `${bp.label}から継承`;
      }
    }

    return "デフォルト";
  };

  if (!element) return null;

  return (
    <form className="space-y-4">
      {element.formDefinition.fields.map((field) => {
        const currentValue = getCurrentValue(field);
        const valueSource = getValueSource(field);

        return (
          <div key={field.name}>
            <div className="mb-2 flex items-center justify-between">
              <Label htmlFor={field.name}>{field.label}</Label>
              <div className="flex items-center gap-2">
                {valueSource && (
                  <span className="text-xs italic text-muted-foreground">
                    {valueSource}
                  </span>
                )}
                {field.responsive && (
                  <span className="text-xs text-muted-foreground">
                    レスポンシブ
                  </span>
                )}
              </div>
            </div>

            {field.type === "text" && (
              <Input
                id={field.name}
                value={(currentValue as string) || ""}
                onChange={(e) => handleChange(field, e.target.value)}
                placeholder={field.placeholder}
              />
            )}

            {field.type === "textarea" && (
              <Textarea
                id={field.name}
                value={(currentValue as string) || ""}
                onChange={(e) => handleChange(field, e.target.value)}
                placeholder={field.placeholder}
                rows={field.rows}
              />
            )}

            {field.type === "number" && (
              <Input
                id={field.name}
                type="number"
                value={(currentValue as number) || 0}
                onChange={(e) => handleChange(field, Number(e.target.value))}
                min={field.min}
                max={field.max}
                step={field.step}
              />
            )}

            {field.type === "select" && (
              <Select
                value={(currentValue as string) || ""}
                onValueChange={(value) => handleChange(field, value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {field.options.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {field.type === "color" && (
              <div className="flex gap-2">
                <Input
                  id={field.name}
                  type="color"
                  value={(currentValue as string) || "#000000"}
                  onChange={(e) => handleChange(field, e.target.value)}
                  className="h-10 w-20"
                />
                <Input
                  type="text"
                  value={(currentValue as string) || ""}
                  onChange={(e) => handleChange(field, e.target.value)}
                  className="flex-1"
                />
              </div>
            )}

            {field.type === "checkbox" && (
              <div className="flex items-center gap-2">
                <input
                  id={field.name}
                  type="checkbox"
                  checked={(currentValue as boolean) || false}
                  onChange={(e) => handleChange(field, e.target.checked)}
                  className="h-4 w-4"
                />
              </div>
            )}
          </div>
        );
      })}
    </form>
  );
};
