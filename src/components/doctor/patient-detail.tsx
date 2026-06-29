"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  ClipboardList,
  StickyNote,
  FlaskConical,
  Plus,
  ArrowLeft,
  Trash2,
  TestTubes,
  Clock,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import Link from "next/link";

interface Props {
  patient: any;
  prescriptions: any[];
  notes: any[];
  labReports: any[];
  labOrders: any[];
  diagnosticCenters: any[];
  doctorId: string;
}

export function PatientDetail({
  patient,
  prescriptions,
  notes,
  labReports,
  labOrders,
  diagnosticCenters,
  doctorId,
}: Props) {
  const router = useRouter();
  const [noteContent, setNoteContent] = useState("");
  const [savingNote, setSavingNote] = useState(false);
  const [showRxForm, setShowRxForm] = useState(false);
  const [rxItems, setRxItems] = useState([
    { medicine_name: "", dosage: "", frequency: "", duration: "", notes: "" },
  ]);
  const [savingRx, setSavingRx] = useState(false);
  const [showLabOrderForm, setShowLabOrderForm] = useState(false);
  const [selectedCenter, setSelectedCenter] = useState("");
  const [selectedTests, setSelectedTests] = useState<string[]>([]);
  const [labOrderNotes, setLabOrderNotes] = useState("");
  const [savingLabOrder, setSavingLabOrder] = useState(false);

  const handleOrderLabTest = async () => {
    if (!selectedCenter || selectedTests.length === 0) return;
    setSavingLabOrder(true);
    try {
      await fetch("/api/doctor/lab-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctor_id: doctorId,
          patient_id: patient.id,
          diagnostic_center_id: selectedCenter,
          tests: selectedTests,
          notes: labOrderNotes || null,
        }),
      });
      setShowLabOrderForm(false);
      setSelectedCenter("");
      setSelectedTests([]);
      setLabOrderNotes("");
      router.refresh();
    } catch (err) {
      console.error(err);
    } finally {
      setSavingLabOrder(false);
    }
  };

  const centerTests = diagnosticCenters.find((c: any) => c.id === selectedCenter)?.tests_offered || [];

  const handleAddNote = async () => {
    if (!noteContent.trim()) return;
    setSavingNote(true);
    await fetch("/api/doctor/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        doctorId,
        patientId: patient.id,
        content: noteContent,
      }),
    });
    setNoteContent("");
    setSavingNote(false);
    router.refresh();
  };

  const addRxItem = () => {
    setRxItems([
      ...rxItems,
      { medicine_name: "", dosage: "", frequency: "", duration: "", notes: "" },
    ]);
  };

  const removeRxItem = (index: number) => {
    if (rxItems.length === 1) return;
    setRxItems(rxItems.filter((_, i) => i !== index));
  };

  const updateRxItem = (index: number, field: string, value: string) => {
    const updated = [...rxItems];
    (updated[index] as any)[field] = value;
    setRxItems(updated);
  };

  const handleCreatePrescription = async () => {
    const validItems = rxItems.filter((i) => i.medicine_name.trim());
    if (validItems.length === 0) return;
    setSavingRx(true);
    await fetch("/api/doctor/prescriptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        doctorId,
        patientId: patient.id,
        items: validItems,
      }),
    });
    setShowRxForm(false);
    setRxItems([
      { medicine_name: "", dosage: "", frequency: "", duration: "", notes: "" },
    ]);
    setSavingRx(false);
    router.refresh();
  };

  const statusColor: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    accepted: "bg-blue-100 text-blue-700",
    declined: "bg-red-100 text-red-700",
    fulfilled: "bg-green-100 text-green-700",
  };

  return (
    <div>
      <Link
        href="/dashboard/doctor/patients"
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-900 mb-4"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Patients
      </Link>

      <div className="flex items-center gap-4 mb-6">
        <div className="w-14 h-14 bg-[#0891B2]/10 rounded-full flex items-center justify-center">
          <span className="text-xl font-bold text-[#0891B2]">
            {patient.user?.name
              ?.split(" ")
              .map((n: string) => n[0])
              .join("")
              .toUpperCase()
              .slice(0, 2) || "?"}
          </span>
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {patient.user?.name || "Unknown"}
          </h1>
          <p className="text-gray-500">{patient.user?.email}</p>
        </div>
      </div>

      <Tabs defaultValue="notes">
        <TabsList>
          <TabsTrigger value="notes" className="gap-1.5">
            <StickyNote className="w-4 h-4" /> Notes
          </TabsTrigger>
          <TabsTrigger value="prescriptions" className="gap-1.5">
            <ClipboardList className="w-4 h-4" /> Prescriptions
          </TabsTrigger>
          <TabsTrigger value="labs" className="gap-1.5">
            <FlaskConical className="w-4 h-4" /> Lab Reports
          </TabsTrigger>
        </TabsList>

        {/* Notes Tab */}
        <TabsContent value="notes" className="mt-4">
          <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4">
            <Textarea
              placeholder="Add a note about this patient..."
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              rows={3}
            />
            <div className="flex justify-end mt-2">
              <Button
                onClick={handleAddNote}
                disabled={!noteContent.trim() || savingNote}
                size="sm"
                className="bg-[#0891B2] hover:bg-[#0E7490] text-white"
              >
                {savingNote ? "Saving..." : "Add Note"}
              </Button>
            </div>
          </div>
          {notes.length === 0 ? (
            <p className="text-center text-gray-400 py-8">No notes yet.</p>
          ) : (
            <div className="space-y-3">
              {notes.map((note: any) => (
                <div
                  key={note.id}
                  className="bg-white rounded-xl border border-gray-200 p-4"
                >
                  <p className="text-sm text-gray-800 whitespace-pre-wrap">
                    {note.content}
                  </p>
                  <p className="text-xs text-gray-400 mt-2">
                    {format(new Date(note.created_at), "MMM d, yyyy · h:mm a")}
                  </p>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Prescriptions Tab */}
        <TabsContent value="prescriptions" className="mt-4">
          <div className="flex justify-end mb-4">
            <Button
              onClick={() => setShowRxForm(!showRxForm)}
              className="bg-[#0891B2] hover:bg-[#0E7490] text-white"
              size="sm"
            >
              <Plus className="w-4 h-4 mr-1" />
              New Prescription
            </Button>
          </div>

          {showRxForm && (
            <div className="bg-white rounded-xl border-2 border-[#0891B2]/20 p-4 mb-4">
              <h3 className="font-semibold text-gray-900 mb-3">
                New Prescription
              </h3>
              <div className="space-y-3">
                {rxItems.map((item, i) => (
                  <div
                    key={i}
                    className="grid grid-cols-12 gap-2 items-start"
                  >
                    <Input
                      placeholder="Medicine name"
                      value={item.medicine_name}
                      onChange={(e) =>
                        updateRxItem(i, "medicine_name", e.target.value)
                      }
                      className="col-span-3"
                    />
                    <Input
                      placeholder="Dosage"
                      value={item.dosage}
                      onChange={(e) =>
                        updateRxItem(i, "dosage", e.target.value)
                      }
                      className="col-span-2"
                    />
                    <Input
                      placeholder="Frequency"
                      value={item.frequency}
                      onChange={(e) =>
                        updateRxItem(i, "frequency", e.target.value)
                      }
                      className="col-span-2"
                    />
                    <Input
                      placeholder="Duration"
                      value={item.duration}
                      onChange={(e) =>
                        updateRxItem(i, "duration", e.target.value)
                      }
                      className="col-span-2"
                    />
                    <Input
                      placeholder="Notes"
                      value={item.notes}
                      onChange={(e) =>
                        updateRxItem(i, "notes", e.target.value)
                      }
                      className="col-span-2"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeRxItem(i)}
                      className="col-span-1"
                      disabled={rxItems.length === 1}
                    >
                      <Trash2 className="w-4 h-4 text-gray-400" />
                    </Button>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between mt-3">
                <Button variant="outline" size="sm" onClick={addRxItem}>
                  <Plus className="w-3 h-3 mr-1" /> Add Medicine
                </Button>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowRxForm(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleCreatePrescription}
                    disabled={savingRx}
                    className="bg-[#0891B2] hover:bg-[#0E7490] text-white"
                  >
                    {savingRx ? "Creating..." : "Create Prescription"}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {prescriptions.length === 0 ? (
            <p className="text-center text-gray-400 py-8">
              No prescriptions yet.
            </p>
          ) : (
            <div className="space-y-3">
              {prescriptions.map((rx: any) => (
                <div
                  key={rx.id}
                  className="bg-white rounded-xl border border-gray-200 p-4"
                >
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium text-gray-900">
                      Prescription ·{" "}
                      {format(new Date(rx.created_at), "MMM d, yyyy")}
                    </p>
                    <Badge
                      className={statusColor[rx.status] || "bg-gray-100"}
                      variant="secondary"
                    >
                      {rx.status}
                    </Badge>
                  </div>
                  {rx.items && rx.items.length > 0 && (
                    <div className="space-y-1">
                      {rx.items.map((item: any) => (
                        <div key={item.id}>
                          <div className="text-sm text-gray-600 flex gap-2">
                            <span className="font-medium">
                              {item.medicine_name}
                            </span>
                            <span className="text-gray-400">
                              {item.dosage} · {item.frequency} · {item.duration}
                            </span>
                          </div>
                          {item.notes && (
                            <p className="text-xs text-gray-400 italic ml-1 mt-0.5">
                              Note: {item.notes}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Lab Reports Tab */}
        <TabsContent value="labs" className="mt-4">
          <div className="flex justify-end mb-4">
            <Button
              onClick={() => setShowLabOrderForm(true)}
              className="bg-[#0891B2] hover:bg-[#0E7490] text-white"
              size="sm"
            >
              <TestTubes className="w-4 h-4 mr-1" />
              Order Lab Test
            </Button>
          </div>

          {labOrders.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Lab Orders</h3>
              <div className="space-y-2">
                {labOrders.map((order: any) => (
                  <div key={order.id} className="bg-white rounded-xl border border-gray-200 p-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-900">
                        {order.diagnostic?.center_name || "Diagnostic Center"}
                      </span>
                      <Badge
                        variant="secondary"
                        className={
                          order.status === "completed"
                            ? "bg-green-100 text-green-700"
                            : order.status === "in_progress"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-yellow-100 text-yellow-700"
                        }
                      >
                        {order.status.replace("_", " ")}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {order.tests.map((t: string) => (
                        <span key={t} className="px-2 py-0.5 rounded bg-gray-100 text-xs text-gray-600">{t}</span>
                      ))}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-gray-400 mt-1">
                      <Clock className="w-3 h-3" />
                      {format(new Date(order.created_at), "MMM d, yyyy")}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {labReports.length === 0 && labOrders.length === 0 ? (
            <p className="text-center text-gray-400 py-8">
              No lab reports or orders yet.
            </p>
          ) : (
            <div className="space-y-3">
              {labReports.map((report: any) => (
                <div
                  key={report.id}
                  className="bg-white rounded-xl border border-gray-200 p-4"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {report.title}
                      </p>
                      <p className="text-xs text-gray-500">
                        {format(
                          new Date(report.created_at),
                          "MMM d, yyyy"
                        )}
                      </p>
                    </div>
                    <Badge
                      variant="secondary"
                      className={
                        report.status === "reviewed"
                          ? "bg-green-100 text-green-700"
                          : report.status === "uploaded"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-yellow-100 text-yellow-700"
                      }
                    >
                      {report.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={showLabOrderForm} onOpenChange={setShowLabOrderForm}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Order Lab Test</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <Label>Diagnostic Center *</Label>
              <select
                value={selectedCenter}
                onChange={(e) => {
                  setSelectedCenter(e.target.value);
                  setSelectedTests([]);
                }}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">Select a center...</option>
                {diagnosticCenters.map((c: any) => (
                  <option key={c.id} value={c.id}>
                    {c.center_name || c.user?.name || "Unnamed Center"}
                  </option>
                ))}
              </select>
            </div>

            {selectedCenter && centerTests.length > 0 && (
              <div>
                <Label>Tests *</Label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {centerTests.map((test: string) => {
                    const isSelected = selectedTests.includes(test);
                    return (
                      <button
                        key={test}
                        type="button"
                        onClick={() =>
                          setSelectedTests(
                            isSelected
                              ? selectedTests.filter((t) => t !== test)
                              : [...selectedTests, test]
                          )
                        }
                        className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                          isSelected
                            ? "bg-[#0891B2]/10 border-[#0891B2] text-[#0891B2]"
                            : "bg-white border-gray-200 text-gray-600 hover:border-gray-300"
                        }`}
                      >
                        {test}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {selectedCenter && centerTests.length === 0 && (
              <p className="text-sm text-gray-400">
                This center has no tests configured.
              </p>
            )}

            <div>
              <Label>Notes (optional)</Label>
              <Textarea
                value={labOrderNotes}
                onChange={(e) => setLabOrderNotes(e.target.value)}
                placeholder="Special instructions..."
                rows={2}
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowLabOrderForm(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleOrderLabTest}
                disabled={!selectedCenter || selectedTests.length === 0 || savingLabOrder}
                className="bg-[#0891B2] hover:bg-[#0E7490] text-white"
              >
                {savingLabOrder ? "Ordering..." : "Place Order"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
