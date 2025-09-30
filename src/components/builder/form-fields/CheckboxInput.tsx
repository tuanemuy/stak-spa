"use client";

import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

interface CheckboxInputProps {
  id?: string;
  value: boolean;
  onChange: (value: boolean) => void;
  label?: string;
}

export function CheckboxInput({
  id,
  value,
  onChange,
  label,
}: CheckboxInputProps) {
  return (
    <div className="flex items-center space-x-2">
      <Switch id={id} checked={value} onCheckedChange={onChange} />
      {label && (
        <Label htmlFor={id} className="cursor-pointer">
          {label}
        </Label>
      )}
    </div>
  );
}
