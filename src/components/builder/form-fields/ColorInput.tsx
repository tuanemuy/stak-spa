"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface ColorInputProps {
  value: string;
  onChange: (value: string) => void;
  presets?: string[];
}

const DEFAULT_PRESETS = [
  "#ffffff",
  "#000000",
  "#ef4444",
  "#f97316",
  "#f59e0b",
  "#eab308",
  "#84cc16",
  "#22c55e",
  "#10b981",
  "#14b8a6",
  "#06b6d4",
  "#0ea5e9",
  "#3b82f6",
  "#6366f1",
  "#8b5cf6",
  "#a855f7",
  "#d946ef",
  "#ec4899",
];

// RGBA値を解析
function parseColor(color: string): {
  r: number;
  g: number;
  b: number;
  a: number;
} {
  // rgba(r, g, b, a) 形式
  const rgbaMatch = color.match(
    /^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/,
  );
  if (rgbaMatch) {
    return {
      r: Number.parseInt(rgbaMatch[1], 10),
      g: Number.parseInt(rgbaMatch[2], 10),
      b: Number.parseInt(rgbaMatch[3], 10),
      a: rgbaMatch[4] ? Number.parseFloat(rgbaMatch[4]) : 1,
    };
  }

  // HEX形式 (#rrggbb または #rgb)
  const hexMatch = color.match(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/);
  if (hexMatch) {
    let hex = hexMatch[1];
    if (hex.length === 3) {
      hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    }
    return {
      r: Number.parseInt(hex.substring(0, 2), 16),
      g: Number.parseInt(hex.substring(2, 4), 16),
      b: Number.parseInt(hex.substring(4, 6), 16),
      a: 1,
    };
  }

  // デフォルト: 黒
  return { r: 0, g: 0, b: 0, a: 1 };
}

// RGBA値をrgba()形式に変換
function formatColor(r: number, g: number, b: number, a: number): string {
  if (a === 1) {
    // 不透明な場合はHEX形式
    const hex = `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
    return hex;
  }
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

export function ColorInput({
  value,
  onChange,
  presets = DEFAULT_PRESETS,
}: ColorInputProps) {
  const [isOpen, setIsOpen] = useState(false);
  const color = parseColor(value);

  const handleColorChange = (newHex: string) => {
    const rgb = parseColor(newHex);
    onChange(formatColor(rgb.r, rgb.g, rgb.b, color.a));
  };

  const handleAlphaChange = (newAlpha: string) => {
    const alpha = Math.max(0, Math.min(1, Number.parseFloat(newAlpha) || 0));
    onChange(formatColor(color.r, color.g, color.b, alpha));
  };

  const handlePresetClick = (preset: string) => {
    onChange(preset);
    setIsOpen(false);
  };

  // プレビュー用のCSS
  const previewHex = `#${color.r.toString(16).padStart(2, "0")}${color.g.toString(16).padStart(2, "0")}${color.b.toString(16).padStart(2, "0")}`;
  const previewStyle = {
    backgroundColor: previewHex,
    opacity: color.a,
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        {/* カラープレビュー + ピッカー */}
        <Popover open={isOpen} onOpenChange={setIsOpen}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              className="h-10 w-20 p-1"
              style={previewStyle}
            >
              <span className="sr-only">カラーを選択</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-64">
            <div className="space-y-3">
              {/* ネイティブカラーピッカー */}
              <div>
                <span className="mb-2 block text-sm font-medium">カラー</span>
                <input
                  type="color"
                  value={previewHex}
                  onChange={(e) => handleColorChange(e.target.value)}
                  className="h-10 w-full cursor-pointer rounded border"
                />
              </div>

              {/* プリセット */}
              {presets.length > 0 && (
                <div>
                  <span className="mb-2 block text-sm font-medium">
                    プリセット
                  </span>
                  <div className="grid grid-cols-6 gap-2">
                    {presets.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => handlePresetClick(preset)}
                        className="h-8 w-8 rounded border-2 border-transparent transition-colors hover:border-primary"
                        style={{ backgroundColor: preset }}
                        aria-label={preset}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </PopoverContent>
        </Popover>

        {/* カラーコード入力 */}
        <Input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="#000000 または rgba(0,0,0,1)"
          className="flex-1"
        />
      </div>

      {/* 透明度（数値入力） */}
      <div className="flex items-center gap-2">
        <Label className="w-16 text-sm">透明度</Label>
        <Input
          type="number"
          value={color.a}
          onChange={(e) => handleAlphaChange(e.target.value)}
          min={0}
          max={1}
          step={0.01}
          className="flex-1"
        />
      </div>
    </div>
  );
}
