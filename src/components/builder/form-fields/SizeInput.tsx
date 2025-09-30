"use client";

import { useEffect, useRef, useState } from "react";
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
  // 内部状態
  const [state, setState] = useState<SizeInputState>(() =>
    parseSizeInputState(value, defaultUnit),
  );

  // 数値モードの履歴を保持（キーワード→数値復帰用）
  const lastNumericRef = useRef<{ value: string; unit: string }>({
    value: "0",
    unit: defaultUnit,
  });

  // 外部からの値変更を反映
  useEffect(() => {
    setState(parseSizeInputState(value, defaultUnit));
  }, [value, defaultUnit]);

  // 数値モードの場合、履歴を更新
  useEffect(() => {
    if (state.mode === "numeric") {
      lastNumericRef.current = { value: state.value, unit: state.unit };
    }
  }, [state]);

  const isInKeywordMode = state.mode === "keyword";

  const handleValueChange = (newValue: string) => {
    if (state.mode !== "numeric") return;

    // 数値バリデーション
    const numValue = Number.parseFloat(newValue);
    if (!Number.isNaN(numValue)) {
      if (min !== undefined && numValue < min) return;
      if (max !== undefined && numValue > max) return;
    }

    const updated: SizeInputState = { ...state, value: newValue };
    setState(updated);
    onChange(formatSizeInputState(updated));
  };

  const handleUnitChange = (newUnit: string) => {
    if (state.mode !== "numeric") return;

    // "unitless" は空文字列として扱う
    const actualUnit = newUnit === "unitless" ? "" : newUnit;
    const updated: SizeInputState = { ...state, unit: actualUnit };
    setState(updated);
    onChange(formatSizeInputState(updated));
  };

  const handlePresetClick = (presetValue: string) => {
    // プリセット選択 → キーワードモードに切り替え
    if (isKeywordValue(presetValue)) {
      const keywordState: SizeInputState = {
        mode: "keyword",
        value: presetValue,
        lastNumeric: lastNumericRef.current,
      };
      setState(keywordState);
      onChange(presetValue);
    } else {
      // プリセットが数値の場合（例: "100%"）
      onChange(presetValue);
      setState(parseSizeInputState(presetValue, defaultUnit));
    }
  };

  const handleSwitchToNumeric = () => {
    // キーワードモード → 数値モードに復帰
    if (state.mode === "keyword") {
      const numericState: SizeInputState = {
        mode: "numeric",
        value: state.lastNumeric.value,
        unit: state.lastNumeric.unit,
      };
      setState(numericState);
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
          className="flex-1 cursor-pointer"
          placeholder={isInKeywordMode ? state.value : undefined}
        />

        {/* 単位セレクター */}
        <Select
          value={
            isInKeywordMode ? "—" : state.unit === "" ? "unitless" : state.unit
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
      </div>
    </div>
  );
}
