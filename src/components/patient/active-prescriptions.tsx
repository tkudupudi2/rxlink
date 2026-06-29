"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  ClipboardList,
  Check,
  X,
  Store,
  ChevronDown,
  ChevronUp,
  ShoppingCart,
  History,
} from "lucide-react";

interface Props {
  prescriptions: any[];
  patientId: string;
  userId: string;
}

const itemStatusLabel: Record<string, string> = {
  needed: "Needed",
  purchased_elsewhere: "Bought Elsewhere",
  not_needed: "Not Needed",
};

const itemStatusColor: Record<string, string> = {
  needed: "bg-blue-100 text-blue-700",
  purchased_elsewhere: "bg-orange-100 text-orange-700",
  not_needed: "bg-gray-100 text-gray-500",
};

const negotiationStatusColor: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  countered: "bg-purple-100 text-purple-700",
  accepted: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
  confirmed: "bg-emerald-100 text-emerald-700",
};

export function ActivePrescriptions({ prescriptions, patientId, userId }: Props) {
  const router = useRouter();
  const [acting, setActing] = useState<string | null>(null);
  const [expandedQuote, setExpandedQuote] = useState<string | null>(null);
  const [counterPrices, setCounterPrices] = useState<Record<string, number>>({});
  const [negotiationHistory, setNegotiationHistory] = useState<Record<string, any[]>>({});
  const [showHistory, setShowHistory] = useState<string | null>(null);
  const [loading, setLoading] = useState<string | null>(null);

  const handleAcceptDecline = async (
    prescriptionId: string,
    action: "accepted" | "declined"
  ) => {
    setActing(prescriptionId);
    await fetch("/api/patient/prescriptions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prescriptionId, status: action }),
    });
    setActing(null);
    router.refresh();
  };

  const handleItemStatus = async (itemId: string, itemStatus: string) => {
    await fetch("/api/patient/prescription-items", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ item_id: itemId, item_status: itemStatus }),
    });
    router.refresh();
  };

  const handleNegotiate = async (quoteId: string, action: string, items?: any[]) => {
    setLoading(quoteId);
    await fetch("/api/negotiate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quote_id: quoteId, action, items }),
    });
    setLoading(null);
    setExpandedQuote(null);
    router.refresh();
  };

  const handleConfirmQuote = async (quoteId: string) => {
    setLoading(quoteId);
    await fetch("/api/patient/confirm-quote", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quote_id: quoteId }),
    });
    setLoading(null);
    router.refresh();
  };

  const fetchHistory = async (quoteId: string) => {
    if (showHistory === quoteId) {
      setShowHistory(null);
      return;
    }
    const res = await fetch(`/api/negotiate/history?quoteId=${quoteId}`);
    if (res.ok) {
      const data = await res.json();
      setNegotiationHistory((prev) => ({ ...prev, [quoteId]: data }));
    }
    setShowHistory(quoteId);
  };

  if (prescriptions.length === 0) {
    return (
      <div className="text-center py-16">
        <ClipboardList className="w-12 h-12 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-500">No prescriptions</p>
        <p className="text-sm text-gray-400 mt-1">
          When a doctor creates a prescription for you, it will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {prescriptions.map((rx) => {
        const isPending = rx.status === "pending";
        const isAccepted = rx.status === "accepted";

        return (
          <div
            key={rx.id}
            className="bg-white rounded-xl border border-gray-200 p-5"
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="font-semibold text-gray-900">
                  Dr. {rx.doctor?.user?.name || "Unknown"}
                </p>
                <p className="text-sm text-gray-500">
                  {format(new Date(rx.created_at), "MMM d, yyyy · h:mm a")}
                </p>
              </div>
              <Badge
                className={
                  isPending
                    ? "bg-yellow-100 text-yellow-700"
                    : isAccepted
                    ? "bg-blue-100 text-blue-700"
                    : "bg-gray-100 text-gray-700"
                }
                variant="secondary"
              >
                {rx.status}
              </Badge>
            </div>

            {/* Medicine Items */}
            {rx.items && rx.items.length > 0 && (
              <div className="bg-gray-50 rounded-lg p-3 mb-4">
                <p className="text-xs font-medium text-gray-500 uppercase mb-2">
                  Medicines
                </p>
                <div className="space-y-2">
                  {rx.items.map((item: any) => (
                    <div key={item.id}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-baseline gap-2">
                          <span className="text-sm font-medium text-gray-900">
                            {item.medicine_name}
                          </span>
                          <span className="text-xs text-gray-500">
                            {item.dosage} · {item.frequency} · {item.duration}
                          </span>
                        </div>
                        {isAccepted && (
                          <select
                            value={item.item_status || "needed"}
                            onChange={(e) => handleItemStatus(item.id, e.target.value)}
                            className="text-xs border border-gray-200 rounded-md px-2 py-1 bg-white"
                          >
                            <option value="needed">Needed</option>
                            <option value="purchased_elsewhere">Bought Elsewhere</option>
                            <option value="not_needed">Not Needed</option>
                          </select>
                        )}
                      </div>
                      {item.notes && (
                        <p className="text-xs text-gray-400 italic mt-0.5 ml-1">
                          Note: {item.notes}
                        </p>
                      )}
                      {isAccepted && item.item_status && item.item_status !== "needed" && (
                        <Badge className={`${itemStatusColor[item.item_status]} text-[10px] mt-1`} variant="secondary">
                          {itemStatusLabel[item.item_status]}
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Pending: Accept/Decline */}
            {isPending && (
              <div className="flex gap-2">
                <Button
                  onClick={() => handleAcceptDecline(rx.id, "accepted")}
                  disabled={acting === rx.id}
                  className="bg-[#0891B2] hover:bg-[#0E7490] text-white"
                  size="sm"
                >
                  <Check className="w-4 h-4 mr-1" /> Accept
                </Button>
                <Button
                  onClick={() => handleAcceptDecline(rx.id, "declined")}
                  disabled={acting === rx.id}
                  variant="outline"
                  size="sm"
                >
                  <X className="w-4 h-4 mr-1" /> Decline
                </Button>
              </div>
            )}

            {/* Accepted: Show Quotes */}
            {isAccepted && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                  <Store className="w-4 h-4 text-[#0891B2]" />
                  Pharmacy Quotes ({rx.quotes?.length || 0})
                </p>

                {(!rx.quotes || rx.quotes.length === 0) ? (
                  <p className="text-sm text-gray-400">
                    Waiting for pharmacies to send quotes...
                  </p>
                ) : (
                  <div className="space-y-3">
                    {rx.quotes.map((quote: any) => {
                      const isExpanded = expandedQuote === quote.id;
                      const canCounter = quote.negotiation_status !== "confirmed" &&
                        quote.negotiation_status !== "rejected" &&
                        quote.last_action_by !== userId;
                      const canConfirm = quote.negotiation_status === "accepted";
                      const quoteItems = quote.quote_items || [];

                      return (
                        <div
                          key={quote.id}
                          className="border border-gray-200 rounded-lg p-3"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <Store className="w-4 h-4 text-gray-400" />
                              <span className="text-sm font-medium text-gray-900">
                                {quote.pharmacy?.store_name || quote.pharmacy?.user?.name || "Pharmacy"}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-gray-900">
                                ₹{Number(quote.total_price).toFixed(2)}
                              </span>
                              <Badge
                                className={negotiationStatusColor[quote.negotiation_status] || "bg-gray-100"}
                                variant="secondary"
                              >
                                {quote.negotiation_status}
                              </Badge>
                            </div>
                          </div>

                          {/* Per-item breakdown */}
                          <div className="space-y-1 mb-2">
                            {quoteItems.map((qi: any) => {
                              const rxItem = rx.items?.find((i: any) => i.id === qi.prescription_item_id);
                              return (
                                <div key={qi.id} className="flex items-center justify-between text-sm">
                                  <div className="flex items-center gap-2">
                                    <span className={`text-gray-700 ${!qi.available ? "line-through text-gray-400" : ""}`}>
                                      {rxItem?.medicine_name || "Item"}
                                    </span>
                                    {!qi.available && (
                                      <Badge className="bg-red-50 text-red-500 text-[10px]" variant="secondary">
                                        Unavailable
                                      </Badge>
                                    )}
                                  </div>
                                  {qi.available && (
                                    <span className="text-gray-600 font-medium">
                                      ₹{Number(qi.unit_price).toFixed(2)}
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                          </div>

                          {/* Action buttons */}
                          <div className="flex items-center gap-2 flex-wrap">
                            {canConfirm && (
                              <Button
                                size="sm"
                                className="h-7 text-xs bg-green-600 hover:bg-green-700 text-white"
                                onClick={() => handleConfirmQuote(quote.id)}
                                disabled={loading === quote.id}
                              >
                                <ShoppingCart className="w-3 h-3 mr-1" />
                                {loading === quote.id ? "Processing..." : "Confirm Order"}
                              </Button>
                            )}
                            {canCounter && quote.negotiation_status !== "rejected" && (
                              <>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-7 text-xs"
                                  onClick={() => {
                                    if (isExpanded) {
                                      setExpandedQuote(null);
                                    } else {
                                      const prices: Record<string, number> = {};
                                      quoteItems.forEach((qi: any) => {
                                        if (qi.available) {
                                          prices[qi.prescription_item_id] = Number(qi.unit_price);
                                        }
                                      });
                                      setCounterPrices(prices);
                                      setExpandedQuote(quote.id);
                                    }
                                  }}
                                >
                                  {isExpanded ? <ChevronUp className="w-3 h-3 mr-1" /> : <ChevronDown className="w-3 h-3 mr-1" />}
                                  Counter Offer
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-7 text-xs text-green-600"
                                  onClick={() => handleNegotiate(quote.id, "accept")}
                                  disabled={loading === quote.id}
                                >
                                  <Check className="w-3 h-3 mr-1" /> Accept Prices
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-7 text-xs text-red-500"
                                  onClick={() => handleNegotiate(quote.id, "reject")}
                                  disabled={loading === quote.id}
                                >
                                  <X className="w-3 h-3 mr-1" /> Reject
                                </Button>
                              </>
                            )}
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 text-xs text-gray-500"
                              onClick={() => fetchHistory(quote.id)}
                            >
                              <History className="w-3 h-3 mr-1" />
                              {showHistory === quote.id ? "Hide" : "History"}
                            </Button>
                          </div>

                          {/* Counter-offer form */}
                          {isExpanded && (
                            <div className="mt-3 pt-3 border-t border-gray-100 space-y-2">
                              <p className="text-xs font-medium text-gray-600">Your counter-offer prices:</p>
                              {quoteItems
                                .filter((qi: any) => qi.available)
                                .map((qi: any) => {
                                  const rxItem = rx.items?.find((i: any) => i.id === qi.prescription_item_id);
                                  return (
                                    <div key={qi.id} className="flex items-center gap-3">
                                      <span className="text-sm text-gray-700 flex-1">
                                        {rxItem?.medicine_name || "Item"}
                                      </span>
                                      <span className="text-xs text-gray-400">Current: ₹{Number(qi.unit_price).toFixed(2)}</span>
                                      <div className="flex items-center gap-1">
                                        <span className="text-xs text-gray-500">₹</span>
                                        <Input
                                          type="number"
                                          step="0.01"
                                          value={counterPrices[qi.prescription_item_id] || ""}
                                          onChange={(e) =>
                                            setCounterPrices((prev) => ({
                                              ...prev,
                                              [qi.prescription_item_id]: parseFloat(e.target.value) || 0,
                                            }))
                                          }
                                          className="w-24 h-7 text-sm"
                                        />
                                      </div>
                                    </div>
                                  );
                                })}
                              <div className="flex justify-end gap-2 mt-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-7 text-xs"
                                  onClick={() => setExpandedQuote(null)}
                                >
                                  Cancel
                                </Button>
                                <Button
                                  size="sm"
                                  className="h-7 text-xs bg-[#0891B2] hover:bg-[#0E7490] text-white"
                                  onClick={() => {
                                    const items = Object.entries(counterPrices).map(
                                      ([prescription_item_id, unit_price]) => ({
                                        prescription_item_id,
                                        unit_price,
                                      })
                                    );
                                    handleNegotiate(quote.id, "counter", items);
                                  }}
                                  disabled={loading === quote.id}
                                >
                                  Send Counter
                                </Button>
                              </div>
                            </div>
                          )}

                          {/* Negotiation history */}
                          {showHistory === quote.id && negotiationHistory[quote.id] && (
                            <div className="mt-3 pt-3 border-t border-gray-100">
                              <p className="text-xs font-medium text-gray-600 mb-2">Negotiation History</p>
                              <div className="space-y-1 max-h-[200px] overflow-y-auto">
                                {negotiationHistory[quote.id].map((entry: any) => {
                                  const rxItem = rx.items?.find((i: any) => i.id === entry.prescription_item_id);
                                  const userName = Array.isArray(entry.offered_by_user)
                                    ? entry.offered_by_user[0]?.name
                                    : entry.offered_by_user?.name;
                                  return (
                                    <div key={entry.id} className="flex items-center gap-2 text-xs">
                                      <span className="text-gray-400 w-24 flex-shrink-0">
                                        {format(new Date(entry.created_at), "MMM d, h:mm a")}
                                      </span>
                                      <Badge
                                        className={
                                          entry.action === "offer" ? "bg-blue-50 text-blue-600" :
                                          entry.action === "counter" ? "bg-purple-50 text-purple-600" :
                                          entry.action === "accept" ? "bg-green-50 text-green-600" :
                                          "bg-red-50 text-red-600"
                                        }
                                        variant="secondary"
                                      >
                                        {entry.action}
                                      </Badge>
                                      <span className="text-gray-600">
                                        {userName || "User"}
                                      </span>
                                      {rxItem && entry.action !== "reject" && (
                                        <span className="text-gray-500">
                                          {rxItem.medicine_name}: ₹{Number(entry.offered_price).toFixed(2)}
                                        </span>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
