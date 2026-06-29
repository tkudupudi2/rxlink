"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Plus, Trash2 } from "lucide-react";

export interface SupplierInventoryItem {
  item_name: string;
  category: string;
  quantity: string;
  unit_price: string;
}

export interface SupplierFormData {
  company_name: string;
  address: string;
  phone: string;
  email: string;
  initial_inventory: SupplierInventoryItem[];
}

interface SupplierFormProps {
  data: SupplierFormData;
  onChange: (data: SupplierFormData) => void;
}

export function SupplierForm({ data, onChange }: SupplierFormProps) {
  const set = (field: keyof SupplierFormData, value: string) =>
    onChange({ ...data, [field]: value });

  const addItem = () => {
    onChange({
      ...data,
      initial_inventory: [
        ...data.initial_inventory,
        { item_name: "", category: "", quantity: "", unit_price: "" },
      ],
    });
  };

  const removeItem = (index: number) => {
    const updated = [...data.initial_inventory];
    updated.splice(index, 1);
    onChange({ ...data, initial_inventory: updated });
  };

  const updateItem = (index: number, field: keyof SupplierInventoryItem, value: string) => {
    const updated = [...data.initial_inventory];
    updated[index] = { ...updated[index], [field]: value };
    onChange({ ...data, initial_inventory: updated });
  };

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="company_name">Company Name *</Label>
        <Input
          id="company_name"
          value={data.company_name}
          onChange={(e) => set("company_name", e.target.value)}
          placeholder="MedTech Surgical Supplies"
          required
        />
      </div>

      <div>
        <Label htmlFor="address">Address *</Label>
        <Input
          id="address"
          value={data.address}
          onChange={(e) => set("address", e.target.value)}
          placeholder="Industrial Area, City"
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
            placeholder="supplier@example.com"
            required
          />
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-gray-700">Initial Inventory (Optional)</p>
          <Button type="button" variant="outline" size="sm" onClick={addItem}>
            <Plus className="w-4 h-4 mr-1" /> Add Item
          </Button>
        </div>
        {data.initial_inventory.map((item, i) => (
          <div key={i} className="flex gap-2 items-end">
            <div className="flex-1">
              {i === 0 && <Label className="text-xs text-gray-500">Item Name</Label>}
              <Input
                value={item.item_name}
                onChange={(e) => updateItem(i, "item_name", e.target.value)}
                placeholder="Surgical gloves"
              />
            </div>
            <div className="w-28">
              {i === 0 && <Label className="text-xs text-gray-500">Category</Label>}
              <Input
                value={item.category}
                onChange={(e) => updateItem(i, "category", e.target.value)}
                placeholder="PPE"
              />
            </div>
            <div className="w-20">
              {i === 0 && <Label className="text-xs text-gray-500">Qty</Label>}
              <Input
                type="number"
                value={item.quantity}
                onChange={(e) => updateItem(i, "quantity", e.target.value)}
                placeholder="500"
              />
            </div>
            <div className="w-24">
              {i === 0 && <Label className="text-xs text-gray-500">Price (₹)</Label>}
              <Input
                type="number"
                value={item.unit_price}
                onChange={(e) => updateItem(i, "unit_price", e.target.value)}
                placeholder="5.00"
              />
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => removeItem(i)}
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
