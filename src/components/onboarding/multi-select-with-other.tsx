"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, X } from "lucide-react";

interface MultiSelectWithOtherProps {
  label: string;
  options: string[];
  value: string[];
  onChange: (selected: string[]) => void;
}

export function MultiSelectWithOther({
  label,
  options,
  value,
  onChange,
}: MultiSelectWithOtherProps) {
  const [otherText, setOtherText] = useState("");

  const toggle = (option: string) => {
    if (value.includes(option)) {
      onChange(value.filter((v) => v !== option));
    } else {
      onChange([...value, option]);
    }
  };

  const addOther = () => {
    const trimmed = otherText.trim();
    if (trimmed && !value.includes(trimmed)) {
      onChange([...value, trimmed]);
      setOtherText("");
    }
  };

  const customItems = value.filter((v) => !options.includes(v));

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-gray-700">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const isSelected = value.includes(option);
          return (
            <button
              key={option}
              type="button"
              onClick={() => toggle(option)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                isSelected
                  ? "bg-[#0891B2]/10 border-[#0891B2] text-[#0891B2]"
                  : "bg-white border-gray-200 text-gray-600 hover:border-gray-300"
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>

      {customItems.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {customItems.map((item) => (
            <span
              key={item}
              className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium bg-[#0891B2]/10 border border-[#0891B2] text-[#0891B2]"
            >
              {item}
              <button
                type="button"
                onClick={() => onChange(value.filter((v) => v !== item))}
                className="hover:text-red-500"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        <Input
          placeholder="Add custom..."
          value={otherText}
          onChange={(e) => setOtherText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addOther();
            }
          }}
          className="flex-1 text-sm"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addOther}
          disabled={!otherText.trim()}
        >
          <Plus className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
