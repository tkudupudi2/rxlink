"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { WeeklyTimingsInput } from "./weekly-timings";
import { Plus, Trash2 } from "lucide-react";
import type { WeeklyTimings } from "@/lib/supabase/types";

export interface PharmacyStockItem {
  medicine_name: string;
  quantity: string;
  unit_price: string;
}

export interface PharmacyFormData {
  store_name: string;
  address: string;
  phone: string;
  email: string;
  timings: WeeklyTimings;
  initial_stock: PharmacyStockItem[];
}

interface PharmacyFormProps {
  data: PharmacyFormData;
  onChange: (data: PharmacyFormData) => void;
}

export function PharmacyForm({ data, onChange }: PharmacyFormProps) {
  const set = (field: keyof PharmacyFormData, value: string) =>
    onChange({ ...data, [field]: value });

  const addStock = () => {
    onChange({
      ...data,
      initial_stock: [...data.initial_stock, { medicine_name: "", quantity: "", unit_price: "" }],
    });
  };

  const removeStock = (index: number) => {
    const updated = [...data.initial_stock];
    updated.splice(index, 1);
    onChange({ ...data, initial_stock: updated });
  };

  const updateStock = (index: number, field: keyof PharmacyStockItem, value: string) => {
    const updated = [...data.initial_stock];
    updated[index] = { ...updated[index], [field]: value };
    onChange({ ...data, initial_stock: updated });
  };

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="store_name">Business Name *</Label>
        <Input
          id="store_name"
          value={data.store_name}
          onChange={(e) => set("store_name", e.target.value)}
          placeholder="MedPlus Pharmacy"
          required
        />
      </div>

      <div>
        <Label htmlFor="address">Address *</Label>
        <Input
          id="address"
          value={data.address}
          onChange={(e) => set("address", e.target.value)}
          placeholder="456 Main Road, City"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="phone">Phone Number *</Label>
          <Input
            id="phone"
            type="tel"
            value={data.phone}
            onChange={(e) => set("phone", e.target.value)}
            placeholder="+91 98765 43210"
            required
          />
        </div>
        <div>
          <Label htmlFor="email">Email *</Label>
          <Input
            id="email"
            type="email"
            value={data.email}
            onChange={(e) => set("email", e.target.value)}
            placeholder="pharmacy@example.com"
            required
          />
        </div>
      </div>

      <WeeklyTimingsInput
        value={data.timings}
        onChange={(t) => onChange({ ...data, timings: t })}
      />

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-gray-700">Initial Stock (Optional)</p>
          <Button type="button" variant="outline" size="sm" onClick={addStock}>
            <Plus className="w-4 h-4 mr-1" /> Add Item
          </Button>
        </div>
        {data.initial_stock.map((item, i) => (
          <div key={i} className="flex gap-2 items-end">
            <div className="flex-1">
              {i === 0 && <Label className="text-xs text-gray-500">Medicine</Label>}
              <Input
                value={item.medicine_name}
                onChange={(e) => updateStock(i, "medicine_name", e.target.value)}
                placeholder="Medicine name"
              />
            </div>
            <div className="w-24">
              {i === 0 && <Label className="text-xs text-gray-500">Qty</Label>}
              <Input
                type="number"
                value={item.quantity}
                onChange={(e) => updateStock(i, "quantity", e.target.value)}
                placeholder="100"
              />
            </div>
            <div className="w-28">
              {i === 0 && <Label className="text-xs text-gray-500">Price (₹)</Label>}
              <Input
                type="number"
                value={item.unit_price}
                onChange={(e) => updateStock(i, "unit_price", e.target.value)}
                placeholder="10.00"
              />
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => removeStock(i)}
              className="h-10 w-10 text-gray-400 hover:text-red-500"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
