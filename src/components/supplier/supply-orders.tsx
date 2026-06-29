"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Clock, Building2 } from "lucide-react";

interface SupplyOrder {
  id: string;
  status: string;
  notes: string | null;
  created_at: string;
  items: Array<{
    id: string;
    item_name: string;
    quantity: number;
    unit_price: number;
  }>;
  pharmacy?: {
    store_name: string | null;
    user?: { name: string; email: string };
  };
}

interface SupplyOrdersProps {
  orders: SupplyOrder[];
  supplierId: string;
}

export function SupplyOrdersList({ orders: initialOrders, supplierId }: SupplyOrdersProps) {
  const router = useRouter();
  const [orders, setOrders] = useState(initialOrders);
  const [loading, setLoading] = useState<string | null>(null);

  const statusColor: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    accepted: "bg-blue-100 text-blue-700",
    fulfilled: "bg-green-100 text-green-700",
    declined: "bg-red-100 text-red-700",
  };

  const updateStatus = async (orderId: string, status: string) => {
    setLoading(orderId);
    try {
      const res = await fetch("/api/supplier/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status }),
      });

      if (res.ok) {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status } : o))
        );
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(null);
    }
  };

  if (orders.length === 0) {
    return (
      <div className="text-center py-12">
        <ShoppingCart className="w-12 h-12 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-500">No supply orders yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {orders.map((order) => {
        const total = order.items.reduce((sum, i) => sum + i.quantity * i.unit_price, 0);

        return (
          <div
            key={order.id}
            className="bg-white rounded-xl border border-gray-200 p-4"
          >
            <div className="flex items-start justify-between mb-2">
              <div>
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-gray-400" />
                  <span className="font-medium text-gray-900">
                    {order.pharmacy?.store_name || order.pharmacy?.user?.name || "Pharmacy"}
                  </span>
                </div>
              </div>
              <Badge
                className={statusColor[order.status] || "bg-gray-100"}
                variant="secondary"
              >
                {order.status}
              </Badge>
            </div>

            <div className="mt-2 space-y-1">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between text-sm">
                  <span className="text-gray-700">{item.item_name} × {item.quantity}</span>
                  <span className="text-gray-500">₹{(item.quantity * item.unit_price).toFixed(2)}</span>
                </div>
              ))}
              <div className="flex items-center justify-between text-sm font-semibold pt-1 border-t border-gray-100">
                <span>Total</span>
                <span>₹{total.toFixed(2)}</span>
              </div>
            </div>

            {order.notes && (
              <p className="text-sm text-gray-500 mt-2 italic">{order.notes}</p>
            )}

            <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
              <div className="flex items-center gap-1 text-xs text-gray-400">
                <Clock className="w-3 h-3" />
                {format(new Date(order.created_at), "MMM d, yyyy h:mm a")}
              </div>

              <div className="flex gap-1">
                {order.status === "pending" && (
                  <>
                    <Button
                      size="sm"
                      className="h-7 text-xs bg-blue-600 hover:bg-blue-700 text-white"
                      onClick={() => updateStatus(order.id, "accepted")}
                      disabled={loading === order.id}
                    >
                      Accept
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs text-red-600 hover:text-red-700"
                      onClick={() => updateStatus(order.id, "declined")}
                      disabled={loading === order.id}
                    >
                      Decline
                    </Button>
                  </>
                )}
                {order.status === "accepted" && (
                  <Button
                    size="sm"
                    className="h-7 text-xs bg-green-600 hover:bg-green-700 text-white"
                    onClick={() => updateStatus(order.id, "fulfilled")}
                    disabled={loading === order.id}
                  >
                    Mark Fulfilled
                  </Button>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
