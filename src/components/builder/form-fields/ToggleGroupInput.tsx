"use client";

import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  type LucideIcon,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface ToggleGroupInputProps {
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; icon: string; tooltip?: string }>;
}

// アイコン名からLucideコンポーネントへのマッピング
const ICON_MAP: Record<string, LucideIcon> = {
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
};

export function ToggleGroupInput({
  value,
  onChange,
  options,
}: ToggleGroupInputProps) {
  return (
    <TooltipProvider>
      <div className="inline-flex rounded-md shadow-xs">
        {options.map((option, index) => {
          const IconComponent = ICON_MAP[option.icon];
          const isSelected = value === option.value;
          const isFirst = index === 0;
          const isLast = index === options.length - 1;

          const button = (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              aria-label={option.tooltip || option.value}
              aria-pressed={isSelected}
              className={cn(
                "inline-flex items-center justify-center h-9 px-2 min-w-9",
                "border border-input bg-transparent",
                "text-sm font-medium transition-colors",
                "hover:bg-accent hover:text-accent-foreground",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                "disabled:pointer-events-none disabled:opacity-50",
                // 角丸の処理
                isFirst && "rounded-l-md",
                isLast && "rounded-r-md",
                !isFirst && "border-l-0",
                // 選択状態のスタイル（最も重要）
                isSelected &&
                  "bg-primary text-primary-foreground hover:bg-primary/90",
              )}
            >
              {IconComponent ? (
                <IconComponent className="h-4 w-4" />
              ) : (
                <span>{option.icon}</span>
              )}
            </button>
          );

          if (option.tooltip) {
            return (
              <Tooltip key={option.value}>
                <TooltipTrigger asChild>{button}</TooltipTrigger>
                <TooltipContent>
                  <p>{option.tooltip}</p>
                </TooltipContent>
              </Tooltip>
            );
          }

          return button;
        })}
      </div>
    </TooltipProvider>
  );
}
