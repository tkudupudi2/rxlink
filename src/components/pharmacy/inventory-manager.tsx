"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Plus, Pencil, Trash2, Boxes } from "lucide-react";

interface InventoryItem {
  id: string;
  medicine_name: string;
  quantity: number;
  unit_price: number;
  last_restocked: string;
}

export function InventoryManager({
  inventory,
  pharmacyId,
}: {
  inventory: InventoryItem[];
  pharmacyId: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<InventoryItem | null>(null);
  const [form, setForm] = useState({
    medicine_name: "",
    quantity: "",
    unit_price: "",
  });
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setForm({ medicine_name: "", quantity: "", unit_price: "" });
    setEditing(null);
  };

  const handleOpen = (item?: InventoryItem) => {
    if (item) {
      setEditing(item);
      setForm({
        medicine_name: item.medicine_name,
        quantity: String(item.quantity),
        unit_price: String(item.unit_price),
      });
    } else {
      resetForm();
    }
    setOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    const method = editing ? "PATCH" : "POST";
    await fetch("/api/pharmacy/inventory", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editing?.id,
        pharmacyId,
        medicine_name: form.medicine_name,
        quantity: parseInt(form.quantity),
        unit_price: parseFloat(form.unit_price),
      }),
    });
    setOpen(false);
    resetForm();
    setSaving(false);
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    await fetch("/api/pharmacy/inventory", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    router.refresh();
  };

  return (
    <div>
      <div className="flex justify-end mb-4">
        <Button
          onClick={() => handleOpen()}
          className="bg-[#0891B2] hover:bg-[#0E7490] text-white"
        >
          <Plus className="w-4 h-4 mr-1" /> Add Item
        </Button>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editing ? "Edit Item" : "Add Inventory Item"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div>
                <Label>Medicine Name</Label>
                <Input
                  value={form.medicine_name}
                  onChange={(e) =>
                    setForm({ ...form, medicine_name: e.target.value })
                  }
                  placeholder="e.g. Amoxicillin 500mg"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Quantity</Label>
                  <Input
                    type="number"
                    value={form.quantity}
                    onChange={(e) =>
                      setForm({ ...form, quantity: e.target.value })
                    }
                    placeholder="0"
                  />
                </div>
                <div>
                  <Label>Unit Price ($)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={form.unit_price}
                    onChange={(e) =>
                      setForm({ ...form, unit_price: e.target.value })
                    }
                    placeholder="0.00"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={!form.medicine_name || saving}
                  className="bg-[#0891B2] hover:bg-[#0E7490] text-white"
                >
                  {saving ? "Saving..." : editing ? "Update" : "Add"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {inventory.length === 0 ? (
        <div className="text-center py-16">
          <Boxes className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No inventory items yet</p>
          <p className="text-sm text-gray-400 mt-1">
            Add medicines to your inventory to start receiving orders.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Medicine</TableHead>
                <TableHead className="text-right">Qty</TableHead>
                <TableHead className="text-right">Unit Price</TableHead>
                <TableHead className="text-right">Last Restocked</TableHead>
                <TableHead className="w-[100px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {inventory.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">
                    {item.medicine_name}
                  </TableCell>
                  <TableCell className="text-right">{item.quantity}</TableCell>
                  <TableCell className="text-right">
                    ₹{Number(item.unit_price).toFixed(2)}
                  </TableCell>
                  <TableCell className="text-right text-gray-500">
                    {format(new Date(item.last_restocked), "MMM d, yyyy")}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleOpen(item)}
                      >
                        <Pencil className="w-4 h-4 text-gray-400" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(item.id)}
                      >
                        <Trash2 className="w-4 h-4 text-red-400" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
