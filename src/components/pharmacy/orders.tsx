"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  ClipboardList,
  ShoppingCart,
  Check,
  X,
  Send,
  ChevronDown,
  ChevronUp,
  History,
} from "lucide-react";

interface Props {
  availablePrescriptions: any[];
  myQuotes: any[];
  pharmacyId: string;
  userId: string;
}

const negotiationStatusColor: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  countered: "bg-purple-100 text-purple-700",
  accepted: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
  confirmed: "bg-emerald-100 text-emerald-700",
};

const itemStatusBadge: Record<string, string> = {
  needed: "bg-blue-100 text-blue-700",
  purchased_elsewhere: "bg-orange-100 text-orange-700",
  not_needed: "bg-gray-100 text-gray-500",
};

export function PharmacyOrders({ availablePrescriptions, myQuotes, pharmacyId, userId }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  // Quoting state for available prescriptions
  const [quotingRx, setQuotingRx] = useState<string | null>(null);
  const [quoteItems, setQuoteItems] = useState<Record<string, { available: boolean; price: number }>>({});

  // Counter state for my quotes
  const [expandedQuote, setExpandedQuote] = useState<string | null>(null);
  const [counterPrices, setCounterPrices] = useState<Record<string, number>>({});
  const [negotiationHistory, setNegotiationHistory] = useState<Record<string, any[]>>({});
  const [showHistory, setShowHistory] = useState<string | null>(null);

  // IDs of prescriptions already quoted by this pharmacy
  const quotedPrescriptionIds = new Set(myQuotes.map((q: any) => q.prescription?.id).filter(Boolean));

  const startQuoting = (rx: any) => {
    const items: Record<string, { available: boolean; price: number }> = {};
    (rx.items || []).forEach((item: any) => {
      if (item.item_status === "needed") {
        items[item.id] = { available: true, price: 0 };
      }
    });
    setQuoteItems(items);
    setQuotingRx(rx.id);
  };

  const submitQuote = async (prescriptionId: string) => {
    setLoading(prescriptionId);
    const items = Object.entries(quoteItems).map(([prescription_item_id, val]) => ({
      prescription_item_id,
      unit_price: val.price,
      available: val.available,
    }));

    await fetch("/api/pharmacy/quotes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pharmacy_id: pharmacyId, prescription_id: prescriptionId, items }),
    });

    setLoading(null);
    setQuotingRx(null);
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

  return (
    <Tabs defaultValue="available" className="w-full">
      <TabsList className="mb-4">
        <TabsTrigger value="available" className="gap-1.5">
          <ClipboardList className="w-4 h-4" /> Available ({availablePrescriptions.filter((rx) => !quotedPrescriptionIds.has(rx.id)).length})
        </TabsTrigger>
        <TabsTrigger value="my-quotes" className="gap-1.5">
          <ShoppingCart className="w-4 h-4" /> My Quotes ({myQuotes.length})
        </TabsTrigger>
      </TabsList>

      {/* Available Prescriptions Tab */}
      <TabsContent value="available">
        {availablePrescriptions.filter((rx) => !quotedPrescriptionIds.has(rx.id)).length === 0 ? (
          <div className="text-center py-16">
            <ClipboardList className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No prescriptions available for quoting</p>
            <p className="text-sm text-gray-400 mt-1">
              When patients accept prescriptions, they will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {availablePrescriptions
              .filter((rx) => !quotedPrescriptionIds.has(rx.id))
              .map((rx: any) => {
                const neededItems = (rx.items || []).filter((i: any) => i.item_status === "needed" || !i.item_status);
                const isQuoting = quotingRx === rx.id;

                return (
                  <div key={rx.id} className="bg-white rounded-xl border border-gray-200 p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="text-sm text-gray-500">
                          Patient: {rx.patient?.user?.name || "Anonymous"}
                        </p>
                        <p className="text-xs text-gray-400">
                          Dr. {rx.doctor?.user?.name || "Unknown"} · {format(new Date(rx.created_at), "MMM d, yyyy")}
                        </p>
                      </div>
                      <Badge className="bg-blue-100 text-blue-700" variant="secondary">
                        {neededItems.length} items needed
                      </Badge>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-3 mb-3">
                      <p className="text-xs font-medium text-gray-500 uppercase mb-2">Items</p>
                      {(rx.items || []).map((item: any) => (
                        <div key={item.id} className="flex items-center justify-between text-sm mb-1">
                          <div className="flex items-center gap-2">
                            <span className={`text-gray-700 ${item.item_status && item.item_status !== "needed" ? "line-through text-gray-400" : ""}`}>
                              {item.medicine_name}
                            </span>
                            <span className="text-xs text-gray-400">
                              {item.dosage} · {item.frequency} · {item.duration}
                            </span>
                          </div>
                          {item.item_status && item.item_status !== "needed" && (
                            <Badge className={`${itemStatusBadge[item.item_status]} text-[10px]`} variant="secondary">
                              {item.item_status === "purchased_elsewhere" ? "Bought Elsewhere" : "Not Needed"}
                            </Badge>
                          )}
                        </div>
                      ))}
                    </div>

                    {isQuoting ? (
                      <div className="space-y-3">
                        <p className="text-sm font-medium text-gray-700">Set your prices:</p>
                        {neededItems.map((item: any) => {
                          const qi = quoteItems[item.id] || { available: true, price: 0 };
                          return (
                            <div key={item.id} className="flex items-center gap-3">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={qi.available}
                                  onChange={(e) =>
                                    setQuoteItems((prev) => ({
                                      ...prev,
                                      [item.id]: { ...qi, available: e.target.checked },
                                    }))
                                  }
                                  className="w-4 h-4 rounded border-gray-300 text-[#0891B2] focus:ring-[#0891B2]"
                                />
                              </label>
                              <span className={`text-sm flex-1 ${!qi.available ? "text-gray-400 line-through" : "text-gray-700"}`}>
                                {item.medicine_name}
                              </span>
                              {qi.available && (
                                <div className="flex items-center gap-1">
                                  <span className="text-xs text-gray-500">₹</span>
                                  <Input
                                    type="number"
                                    step="0.01"
                                    placeholder="Price"
                                    value={qi.price || ""}
                                    onChange={(e) =>
                                      setQuoteItems((prev) => ({
                                        ...prev,
                                        [item.id]: { ...qi, price: parseFloat(e.target.value) || 0 },
                                      }))
                                    }
                                    className="w-24 h-7 text-sm"
                                  />
                                </div>
                              )}
                            </div>
                          );
                        })}
                        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                          <span className="text-sm text-gray-500">
                            Total: ₹{Object.values(quoteItems).filter((qi) => qi.available).reduce((sum, qi) => sum + qi.price, 0).toFixed(2)}
                          </span>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" onClick={() => setQuotingRx(null)}>Cancel</Button>
                            <Button
                              size="sm"
                              className="bg-[#0891B2] hover:bg-[#0E7490] text-white"
                              onClick={() => submitQuote(rx.id)}
                              disabled={loading === rx.id}
                            >
                              <Send className="w-3 h-3 mr-1" /> {loading === rx.id ? "Sending..." : "Send Quote"}
                            </Button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <Button
                        size="sm"
                        className="bg-[#0891B2] hover:bg-[#0E7490] text-white"
                        onClick={() => startQuoting(rx)}
                      >
                        <Send className="w-3.5 h-3.5 mr-1" /> Send Quote
                      </Button>
                    )}
                  </div>
                );
              })}
          </div>
        )}
      </TabsContent>

      {/* My Quotes Tab */}
      <TabsContent value="my-quotes">
        {myQuotes.length === 0 ? (
          <div className="text-center py-16">
            <ShoppingCart className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No quotes sent yet</p>
            <p className="text-sm text-gray-400 mt-1">
              Send quotes on available prescriptions to see them here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {myQuotes.map((quote: any) => {
              const isExpanded = expandedQuote === quote.id;
              const canCounter =
                quote.negotiation_status !== "confirmed" &&
                quote.negotiation_status !== "rejected" &&
                quote.last_action_by !== userId;
              const qItems = quote.quote_items || [];
              const rxItems = quote.prescription?.items || [];

              return (
                <div key={quote.id} className="bg-white rounded-xl border border-gray-200 p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-semibold text-gray-900">
                        Quote #{quote.id.slice(0, 8)}
                      </p>
                      <p className="text-sm text-gray-500">
                        Patient: {quote.prescription?.patient?.user?.name || "Anonymous"} ·{" "}
                        {format(new Date(quote.created_at), "MMM d, yyyy")}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold text-gray-900">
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
                  <div className="bg-gray-50 rounded-lg p-3 mb-3 space-y-1">
                    {qItems.map((qi: any) => {
                      const rxItem = rxItems.find((i: any) => i.id === qi.prescription_item_id);
                      return (
                        <div key={qi.id} className="flex items-center justify-between text-sm">
                          <span className={!qi.available ? "text-gray-400 line-through" : "text-gray-700"}>
                            {rxItem?.medicine_name || "Item"}
                          </span>
                          {qi.available ? (
                            <span className="font-medium text-gray-600">₹{Number(qi.unit_price).toFixed(2)}</span>
                          ) : (
                            <Badge className="bg-red-50 text-red-500 text-[10px]" variant="secondary">Unavailable</Badge>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Action buttons */}
                  <div className="flex items-center gap-2 flex-wrap">
                    {canCounter && (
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
                              qItems.forEach((qi: any) => {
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
                          Edit Prices
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 text-xs text-green-600"
                          onClick={() => handleNegotiate(quote.id, "accept")}
                          disabled={loading === quote.id}
                        >
                          <Check className="w-3 h-3 mr-1" /> Accept Counter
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
                    {quote.negotiation_status === "confirmed" && (
                      <Badge className="bg-emerald-100 text-emerald-700" variant="secondary">
                        ✓ Order Confirmed
                      </Badge>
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

                  {/* Counter form */}
                  {isExpanded && (
                    <div className="mt-3 pt-3 border-t border-gray-100 space-y-2">
                      <p className="text-xs font-medium text-gray-600">Update your prices:</p>
                      {qItems
                        .filter((qi: any) => qi.available)
                        .map((qi: any) => {
                          const rxItem = rxItems.find((i: any) => i.id === qi.prescription_item_id);
                          return (
                            <div key={qi.id} className="flex items-center gap-3">
                              <span className="text-sm text-gray-700 flex-1">{rxItem?.medicine_name || "Item"}</span>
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
                        <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => setExpandedQuote(null)}>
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
                          Send Updated Prices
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
                          const rxItem = rxItems.find((i: any) => i.id === entry.prescription_item_id);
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
                              <span className="text-gray-600">{userName || "User"}</span>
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
      </TabsContent>
    </Tabs>
  );
}
