"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TestTubes, Clock, User } from "lucide-react";

interface LabOrder {
  id: string;
  tests: string[];
  status: string;
  notes: string | null;
  created_at: string;
  doctor?: {
    specialty: string | null;
    user?: { name: string; email: string };
  };
  patient?: {
    full_name: string | null;
    user?: { name: string; email: string };
  };
}

interface LabOrdersProps {
  orders: LabOrder[];
  diagnosticId: string;
}

export function LabOrdersList({ orders: initialOrders, diagnosticId }: LabOrdersProps) {
  const router = useRouter();
  const [orders, setOrders] = useState(initialOrders);
  const [loading, setLoading] = useState<string | null>(null);

  const statusColor: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    in_progress: "bg-blue-100 text-blue-700",
    completed: "bg-green-100 text-green-700",
  };

  const updateStatus = async (orderId: string, status: string) => {
    setLoading(orderId);
    try {
      const res = await fetch("/api/diagnostic/orders", {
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
        <TestTubes className="w-12 h-12 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-500">No lab orders yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {orders.map((order) => (
        <div
          key={order.id}
          className="bg-white rounded-xl border border-gray-200 p-4"
        >
          <div className="flex items-start justify-between mb-2">
            <div>
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-gray-400" />
                <span className="font-medium text-gray-900">
                  {order.patient?.full_name || order.patient?.user?.name || "Patient"}
                </span>
              </div>
              <p className="text-sm text-gray-500 mt-0.5">
                Referred by Dr. {order.doctor?.user?.name || "Unknown"}{" "}
                {order.doctor?.specialty && `(${order.doctor.specialty})`}
              </p>
            </div>
            <Badge
              className={statusColor[order.status] || "bg-gray-100"}
              variant="secondary"
            >
              {order.status.replace("_", " ")}
            </Badge>
          </div>

          <div className="flex flex-wrap gap-1.5 mt-2">
            {order.tests.map((test) => (
              <span
                key={test}
                className="px-2 py-0.5 rounded bg-gray-100 text-xs font-medium text-gray-600"
              >
                {test}
              </span>
            ))}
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
                <Button
                  size="sm"
                  className="h-7 text-xs bg-blue-600 hover:bg-blue-700 text-white"
                  onClick={() => updateStatus(order.id, "in_progress")}
                  disabled={loading === order.id}
                >
                  Start Processing
                </Button>
              )}
              {order.status === "in_progress" && (
                <Button
                  size="sm"
                  className="h-7 text-xs bg-green-600 hover:bg-green-700 text-white"
                  onClick={() => updateStatus(order.id, "completed")}
                  disabled={loading === order.id}
                >
                  Mark Complete
                </Button>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
