"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DEFAULT_SIZE_PRESETS,
  DEFAULT_SIZE_UNITS,
  formatSizeInputState,
  isKeywordValue,
  parseSizeInputState,
  type SizeInputState,
} from "@/lib/form/size-value";

interface SizeInputProps {
  value: string;
  onChange: (value: string) => void;
  defaultUnit?: string;
  units?: string[];
  presets?: Array<{ label: string; value: string }>;
  min?: number;
  max?: number;
}

export function SizeInput({
  value,
  onChange,
  defaultUnit = "px",
  units = [...DEFAULT_SIZE_UNITS],
  presets = [...DEFAULT_SIZE_PRESETS],
  min,
  max,
}: SizeInputProps) {
  // 現在の状態を外部値からパース
  const state = parseSizeInputState(value, defaultUnit);

  // 数値モードの履歴を保持（キーワード→数値復帰用）
  const lastNumericRef = useRef<{ value: string; unit: string }>({
    value: "1.5",
    unit: defaultUnit,
  });

  // 数値モードの場合、履歴を更新
  useEffect(() => {
    if (state.mode === "numeric" && state.value) {
      lastNumericRef.current = { value: state.value, unit: state.unit };
    }
  }, [state]);

  const isInKeywordMode = state.mode === "keyword";
  const showUnitSelector = units.length > 1;

  const handleValueChange = (newValue: string) => {
    if (state.mode !== "numeric") return;

    // 空文字列は許可（削除操作）
    if (newValue === "") {
      const updated: SizeInputState = { ...state, value: "" };
      onChange(formatSizeInputState(updated));
      return;
    }

    // 数値バリデーション（数値として解釈できる場合のみ）
    const numValue = Number.parseFloat(newValue);
    if (!Number.isNaN(numValue)) {
      if (min !== undefined && numValue < min) return;
      if (max !== undefined && numValue > max) return;
    }

    const updated: SizeInputState = { ...state, value: newValue };
    onChange(formatSizeInputState(updated));
  };

  const handleUnitChange = (newUnit: string) => {
    if (state.mode !== "numeric") return;

    // "unitless" は空文字列として扱う
    const actualUnit = newUnit === "unitless" ? "" : newUnit;
    const updated: SizeInputState = {
      ...state,
      unit: actualUnit,
      // 値が空の場合は最後の数値を復元
      value: state.value || lastNumericRef.current.value,
    };
    onChange(formatSizeInputState(updated));
  };

  const handlePresetClick = (presetValue: string) => {
    // プリセット選択 → キーワードモードに切り替え
    if (isKeywordValue(presetValue)) {
      onChange(presetValue);
    } else {
      // プリセットが数値の場合（例: "100%"）
      onChange(presetValue);
    }
  };

  const handleSwitchToNumeric = () => {
    // キーワードモード → 数値モードに復帰
    if (state.mode === "keyword") {
      const lastNumeric = state.lastNumeric || lastNumericRef.current;
      const numericState: SizeInputState = {
        mode: "numeric",
        value: lastNumeric.value,
        unit: lastNumeric.unit,
      };
      onChange(formatSizeInputState(numericState));
    }
  };

  return (
    <div className="space-y-2">
      {/* プリセットボタン */}
      {presets.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {presets.map((preset) => (
            <Button
              key={preset.value}
              type="button"
              variant={value === preset.value ? "secondary" : "outline"}
              size="sm"
              onClick={() => handlePresetClick(preset.value)}
              className="h-7 px-2 text-xs"
            >
              {preset.label}
            </Button>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        {/* 数値入力 */}
        <Input
          type="text"
          value={isInKeywordMode ? state.value : state.value}
          onChange={(e) => handleValueChange(e.target.value)}
          onClick={handleSwitchToNumeric}
          readOnly={isInKeywordMode}
          className={showUnitSelector ? "flex-1 cursor-pointer" : "flex-1"}
          placeholder={isInKeywordMode ? state.value : undefined}
        />

        {/* 単位セレクター（複数単位がある場合のみ表示） */}
        {showUnitSelector && (
          <Select
            value={
              isInKeywordMode
                ? "—"
                : state.unit === ""
                  ? "unitless"
                  : state.unit
            }
            onValueChange={handleUnitChange}
            disabled={isInKeywordMode}
          >
            <SelectTrigger className="w-24" onClick={handleSwitchToNumeric}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {units.map((unit) => (
                <SelectItem key={unit} value={unit}>
                  {unit === "unitless" ? "-" : unit}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
    </div>
  );
}
