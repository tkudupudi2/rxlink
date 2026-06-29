"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, ShoppingCart, Check, Truck } from "lucide-react";

interface Supplier {
  id: string;
  company_name: string | null;
  user?: any;
}

interface SupplierItem {
  id: string;
  item_name: string;
  category: string | null;
  quantity: number;
  unit_price: number;
}

interface CartItem {
  item_name: string;
  quantity: number;
  unit_price: number;
}

interface OrderSuppliesProps {
  pharmacyId: string;
  suppliers: Supplier[];
}

export function OrderSupplies({ pharmacyId, suppliers }: OrderSuppliesProps) {
  const router = useRouter();
  const [selectedSupplier, setSelectedSupplier] = useState("");
  const [supplierItems, setSupplierItems] = useState<SupplierItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetchingItems, setFetchingItems] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!selectedSupplier) {
      setSupplierItems([]);
      setCart([]);
      return;
    }

    const fetchItems = async () => {
      setFetchingItems(true);
      try {
        const res = await fetch(`/api/suppliers/inventory?supplierId=${selectedSupplier}`);
        if (res.ok) {
          const data = await res.json();
          setSupplierItems(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setFetchingItems(false);
      }
    };
    fetchItems();
  }, [selectedSupplier]);

  const addToCart = (item: SupplierItem) => {
    const existing = cart.find((c) => c.item_name === item.item_name);
    if (existing) return;
    setCart([...cart, { item_name: item.item_name, quantity: 1, unit_price: item.unit_price }]);
  };

  const removeFromCart = (index: number) => {
    setCart(cart.filter((_, i) => i !== index));
  };

  const updateCartQty = (index: number, qty: number) => {
    const updated = [...cart];
    updated[index] = { ...updated[index], quantity: qty };
    setCart(updated);
  };

  const total = cart.reduce((sum, i) => sum + i.quantity * i.unit_price, 0);

  const handleOrder = async () => {
    if (cart.length === 0 || !selectedSupplier) return;
    setLoading(true);
    try {
      const res = await fetch("/api/pharmacy/supply-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pharmacy_id: pharmacyId,
          supplier_id: selectedSupplier,
          items: cart,
          notes: notes || null,
        }),
      });

      if (res.ok) {
        setSuccess(true);
        setTimeout(() => {
          setSuccess(false);
          setCart([]);
          setNotes("");
          setSelectedSupplier("");
          router.refresh();
        }, 2000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Check className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Order Placed!</h2>
        <p className="text-gray-500">Your supply order has been submitted.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Label>Select Supplier *</Label>
        <select
          value={selectedSupplier}
          onChange={(e) => setSelectedSupplier(e.target.value)}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring mt-1"
        >
          <option value="">Choose a supplier...</option>
          {suppliers.map((s) => (
            <option key={s.id} value={s.id}>
              {s.company_name || (Array.isArray(s.user) ? s.user[0]?.name : s.user?.name) || "Unnamed Supplier"}
            </option>
          ))}
        </select>
      </div>

      {selectedSupplier && (
        <>
          {fetchingItems ? (
            <p className="text-gray-500 text-sm">Loading inventory...</p>
          ) : supplierItems.length === 0 ? (
            <p className="text-gray-400 text-sm">This supplier has no inventory items.</p>
          ) : (
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <p className="text-sm font-medium text-gray-700 mb-3">Available Items</p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {supplierItems.map((item) => {
                  const inCart = cart.some((c) => c.item_name === item.item_name);
                  return (
                    <button
                      key={item.id}
                      onClick={() => addToCart(item)}
                      disabled={inCart}
                      className={`p-3 rounded-lg border text-left transition-colors ${
                        inCart
                          ? "border-[#0891B2] bg-[#0891B2]/5 opacity-60"
                          : "border-gray-200 hover:border-[#0891B2]"
                      }`}
                    >
                      <p className="font-medium text-sm text-gray-900">{item.item_name}</p>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-xs text-gray-500">
                          {item.category || "General"}
                        </span>
                        <span className="text-xs font-medium text-[#0891B2]">
                          ₹{item.unit_price}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {item.quantity} in stock
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {cart.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-center gap-2 mb-3">
                <ShoppingCart className="w-4 h-4 text-[#0891B2]" />
                <p className="text-sm font-medium text-gray-700">Order Cart ({cart.length})</p>
              </div>

              <div className="space-y-2">
                {cart.map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="flex-1 text-sm text-gray-900">{item.item_name}</span>
                    <span className="text-xs text-gray-500">₹{item.unit_price} ×</span>
                    <Input
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={(e) => updateCartQty(i, parseInt(e.target.value) || 1)}
                      className="w-20 h-8 text-sm"
                    />
                    <span className="text-sm font-medium text-gray-700 w-20 text-right">
                      ₹{(item.quantity * item.unit_price).toFixed(2)}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-red-400 hover:text-red-600"
                      onClick={() => removeFromCart(i)}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100 font-semibold text-sm">
                <span>Total</span>
                <span>₹{total.toFixed(2)}</span>
              </div>
            </div>
          )}

          <div>
            <Label>Notes (optional)</Label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Delivery instructions, urgency, etc."
              rows={2}
            />
          </div>

          <div className="flex justify-end">
            <Button
              onClick={handleOrder}
              disabled={cart.length === 0 || loading}
              className="bg-[#0891B2] hover:bg-[#0E7490] text-white"
            >
              <Truck className="w-4 h-4 mr-1" />
              {loading ? "Placing Order..." : "Place Order"}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
