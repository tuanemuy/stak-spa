"use client";

import { useMemo, useState } from "react";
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
  DEFAULT_SPACING_UNITS,
  formatSizeValue,
  formatSpacingValue,
  parseSpacingValue,
  type SizeValue,
} from "@/lib/form/spacing-value";

interface SpacingInputProps {
  value: string;
  onChange: (value: string) => void;
  defaultUnit?: string;
  units?: string[];
  allowIndividual?: boolean;
}

export function SpacingInput({
  value,
  onChange,
  defaultUnit = "rem",
  units = [...DEFAULT_SPACING_UNITS],
  allowIndividual = true,
}: SpacingInputProps) {
  const spacingValue = useMemo(() => parseSpacingValue(value), [value]);
  const [mode, setMode] = useState<"unified" | "individual">(spacingValue.mode);

  const handleUnifiedChange = (field: keyof SizeValue, newValue: string) => {
    const current = spacingValue.unified || { value: "0", unit: defaultUnit };
    const updated: SizeValue = { ...current, [field]: newValue };

    const formatted = formatSpacingValue({
      mode: "unified",
      unified: updated,
    });

    onChange(formatted);
  };

  const handleIndividualChange = (
    direction: "top" | "right" | "bottom" | "left",
    field: keyof SizeValue,
    newValue: string,
  ) => {
    const current = spacingValue.individual || {
      top: { value: "0", unit: defaultUnit },
      right: { value: "0", unit: defaultUnit },
      bottom: { value: "0", unit: defaultUnit },
      left: { value: "0", unit: defaultUnit },
    };

    const updated = {
      ...current,
      [direction]: {
        ...current[direction],
        [field]: newValue,
      },
    };

    const formatted = formatSpacingValue({
      mode: "individual",
      individual: updated,
    });

    onChange(formatted);
  };

  const toggleMode = () => {
    const newMode = mode === "unified" ? "individual" : "unified";
    setMode(newMode);

    if (newMode === "unified") {
      // 個別モードから統一モードへ: top の値を使用
      const topValue = spacingValue.individual?.top || {
        value: "0",
        unit: defaultUnit,
      };
      onChange(formatSizeValue(topValue));
    } else {
      // 統一モードから個別モードへ: 全方向に同じ値を設定
      const unified = spacingValue.unified || { value: "0", unit: defaultUnit };
      onChange(
        formatSpacingValue({
          mode: "individual",
          individual: {
            top: unified,
            right: unified,
            bottom: unified,
            left: unified,
          },
        }),
      );
    }
  };

  return (
    <div className="space-y-2">
      {/* モード切り替えボタン */}
      {allowIndividual && (
        <div className="flex justify-end">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={toggleMode}
            className="h-7 text-xs"
          >
            {mode === "unified" ? "↑→↓←" : "≡→←≡"}
          </Button>
        </div>
      )}

      {mode === "unified" ? (
        // 統一モード
        <div className="flex gap-2">
          <Input
            type="text"
            value={spacingValue.unified?.value || "0"}
            onChange={(e) => handleUnifiedChange("value", e.target.value)}
            className="flex-1"
          />
          <Select
            value={spacingValue.unified?.unit || defaultUnit}
            onValueChange={(v) => handleUnifiedChange("unit", v)}
          >
            <SelectTrigger className="w-24">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {units.map((unit) => (
                <SelectItem key={unit} value={unit}>
                  {unit}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : (
        // 個別モード
        <div className="space-y-2">
          {(["top", "right", "bottom", "left"] as const).map((direction) => {
            const dirValue = spacingValue.individual?.[direction] || {
              value: "0",
              unit: defaultUnit,
            };

            const labels = {
              top: "上",
              right: "右",
              bottom: "下",
              left: "左",
            };

            return (
              <div key={direction} className="flex items-center gap-2">
                <span className="w-6 text-xs text-muted-foreground">
                  {labels[direction]}
                </span>
                <Input
                  type="text"
                  value={dirValue.value}
                  onChange={(e) =>
                    handleIndividualChange(direction, "value", e.target.value)
                  }
                  className="flex-1"
                />
                <Select
                  value={dirValue.unit || defaultUnit}
                  onValueChange={(v) =>
                    handleIndividualChange(direction, "unit", v)
                  }
                >
                  <SelectTrigger className="w-24">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {units.map((unit) => (
                      <SelectItem key={unit} value={unit}>
                        {unit}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
