"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash2 } from "lucide-react";
import type { WeeklyTimings, TimeRange } from "@/lib/supabase/types";

const DAYS = [
  { key: "mon" as const, label: "Monday" },
  { key: "tue" as const, label: "Tuesday" },
  { key: "wed" as const, label: "Wednesday" },
  { key: "thu" as const, label: "Thursday" },
  { key: "fri" as const, label: "Friday" },
  { key: "sat" as const, label: "Saturday" },
  { key: "sun" as const, label: "Sunday" },
];

interface WeeklyTimingsInputProps {
  value: WeeklyTimings;
  onChange: (timings: WeeklyTimings) => void;
}

export function WeeklyTimingsInput({ value, onChange }: WeeklyTimingsInputProps) {
  const [enabledDays, setEnabledDays] = useState<Set<string>>(() => {
    const set = new Set<string>();
    for (const day of DAYS) {
      if (value[day.key] && value[day.key]!.length > 0) {
        set.add(day.key);
      }
    }
    return set;
  });

  const toggleDay = (dayKey: string) => {
    const next = new Set(enabledDays);
    if (next.has(dayKey)) {
      next.delete(dayKey);
      const updated = { ...value };
      delete updated[dayKey as keyof WeeklyTimings];
      onChange(updated);
    } else {
      next.add(dayKey);
      onChange({ ...value, [dayKey]: [{ start: "09:00", end: "17:00" }] });
    }
    setEnabledDays(next);
  };

  const addRange = (dayKey: string) => {
    const ranges = value[dayKey as keyof WeeklyTimings] || [];
    onChange({ ...value, [dayKey]: [...ranges, { start: "09:00", end: "17:00" }] });
  };

  const removeRange = (dayKey: string, index: number) => {
    const ranges = [...(value[dayKey as keyof WeeklyTimings] || [])];
    ranges.splice(index, 1);
    if (ranges.length === 0) {
      const updated = { ...value };
      delete updated[dayKey as keyof WeeklyTimings];
      onChange(updated);
      setEnabledDays((prev) => {
        const next = new Set(prev);
        next.delete(dayKey);
        return next;
      });
    } else {
      onChange({ ...value, [dayKey]: ranges });
    }
  };

  const updateRange = (dayKey: string, index: number, field: keyof TimeRange, val: string) => {
    const ranges = [...(value[dayKey as keyof WeeklyTimings] || [])];
    ranges[index] = { ...ranges[index], [field]: val };
    onChange({ ...value, [dayKey]: ranges });
  };

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-gray-700">Weekly Timings</p>
      {DAYS.map((day) => {
        const isEnabled = enabledDays.has(day.key);
        const ranges = value[day.key] || [];

        return (
          <div key={day.key} className="border border-gray-200 rounded-lg p-3">
            <div className="flex items-center justify-between mb-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isEnabled}
                  onChange={() => toggleDay(day.key)}
                  className="w-4 h-4 rounded border-gray-300 text-[#0891B2] focus:ring-[#0891B2]"
                />
                <span className={`text-sm font-medium ${isEnabled ? "text-gray-900" : "text-gray-400"}`}>
                  {day.label}
                </span>
              </label>
              {isEnabled && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => addRange(day.key)}
                  className="text-xs text-[#0891B2] hover:text-[#0E7490]"
                >
                  <Plus className="w-3 h-3 mr-1" /> Add slot
                </Button>
              )}
            </div>
            {isEnabled && ranges.map((range, i) => (
              <div key={i} className="flex items-center gap-2 mt-2">
                <Input
                  type="time"
                  value={range.start}
                  onChange={(e) => updateRange(day.key, i, "start", e.target.value)}
                  className="w-32 text-sm"
                />
                <span className="text-gray-400 text-sm">to</span>
                <Input
                  type="time"
                  value={range.end}
                  onChange={(e) => updateRange(day.key, i, "end", e.target.value)}
                  className="w-32 text-sm"
                />
                {ranges.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeRange(day.key, i)}
                    className="h-8 w-8 text-gray-400 hover:text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
