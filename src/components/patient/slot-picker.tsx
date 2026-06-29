"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { format, addDays, startOfDay, setHours, setMinutes, isBefore } from "date-fns";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";

interface TimeRange {
  start: string;
  end: string;
}

interface Doctor {
  id: string;
  specialty: string | null;
  hospital_name: string | null;
  timings: Record<string, TimeRange[]> | null;
  user?: { name: string; email: string };
}

interface SlotPickerProps {
  doctor: Doctor;
  patientId: string;
  onBack: () => void;
}

const DAY_MAP: Record<number, string> = {
  0: "sun",
  1: "mon",
  2: "tue",
  3: "wed",
  4: "thu",
  5: "fri",
  6: "sat",
};

function generateSlots(date: Date, ranges: TimeRange[]): Date[] {
  const slots: Date[] = [];
  const now = new Date();

  for (const range of ranges) {
    const [startH, startM] = range.start.split(":").map(Number);
    const [endH, endM] = range.end.split(":").map(Number);

    let current = setMinutes(setHours(startOfDay(date), startH), startM);
    const end = setMinutes(setHours(startOfDay(date), endH), endM);

    while (isBefore(current, end)) {
      if (!isBefore(current, now)) {
        slots.push(new Date(current));
      }
      current = new Date(current.getTime() + 30 * 60 * 1000);
    }
  }

  return slots;
}

export function SlotPicker({ doctor, patientId, onBack }: SlotPickerProps) {
  const router = useRouter();
  const [bookedSlots, setBookedSlots] = useState<Set<string>>(new Set());
  const [selectedSlot, setSelectedSlot] = useState<Date | null>(null);
  const [booking, setBooking] = useState(false);
  const [success, setSuccess] = useState(false);

  const today = startOfDay(new Date());
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i));

  useEffect(() => {
    const fetchBooked = async () => {
      const res = await fetch(`/api/doctors?booked=true&doctor_id=${doctor.id}`);
      if (res.ok) {
        const data = await res.json();
        const set = new Set<string>();
        for (const apt of data) {
          set.add(apt.scheduled_at);
        }
        setBookedSlots(set);
      }
    };
    fetchBooked();
  }, [doctor.id]);

  const handleBook = async () => {
    if (!selectedSlot) return;
    setBooking(true);

    try {
      const res = await fetch("/api/patient/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctor_id: doctor.id,
          patient_id: patientId,
          scheduled_at: selectedSlot.toISOString(),
        }),
      });

      if (res.ok) {
        setSuccess(true);
        setTimeout(() => router.push("/dashboard/patient/appointments"), 1500);
      }
    } catch (err) {
      console.error("Booking error:", err);
    } finally {
      setBooking(false);
    }
  };

  if (success) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Check className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Appointment Booked!</h2>
        <p className="text-gray-500">Redirecting to your appointments...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Book with {doctor.user?.name || "Doctor"}
          </h2>
          <p className="text-sm text-gray-500">
            {doctor.specialty} · {doctor.hospital_name}
          </p>
        </div>
        <Button variant="outline" onClick={onBack}>
          ← Back
        </Button>
      </div>

      <div className="space-y-4">
        {days.map((day) => {
          const dayKey = DAY_MAP[day.getDay()];
          const ranges = doctor.timings?.[dayKey];

          if (!ranges || ranges.length === 0) return null;

          const slots = generateSlots(day, ranges);
          if (slots.length === 0) return null;

          return (
            <div key={day.toISOString()} className="bg-white rounded-xl border border-gray-200 p-4">
              <p className="font-medium text-gray-900 mb-3">
                {format(day, "EEEE, MMM d")}
              </p>
              <div className="flex flex-wrap gap-2">
                {slots.map((slot) => {
                  const iso = slot.toISOString();
                  const isBooked = bookedSlots.has(iso);
                  const isSelected = selectedSlot?.toISOString() === iso;

                  return (
                    <button
                      key={iso}
                      disabled={isBooked}
                      onClick={() => setSelectedSlot(slot)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                        isBooked
                          ? "bg-gray-100 text-gray-300 border-gray-100 cursor-not-allowed"
                          : isSelected
                            ? "bg-[#0891B2] text-white border-[#0891B2]"
                            : "bg-white text-gray-700 border-gray-200 hover:border-[#0891B2]"
                      }`}
                    >
                      {format(slot, "h:mm a")}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {selectedSlot && (
        <div className="mt-6 bg-[#0891B2]/5 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Selected slot</p>
            <p className="font-semibold text-gray-900">
              {format(selectedSlot, "EEEE, MMM d · h:mm a")}
            </p>
          </div>
          <Button
            onClick={handleBook}
            disabled={booking}
            className="bg-[#0891B2] hover:bg-[#0E7490] text-white"
          >
            {booking ? "Booking..." : "Confirm Booking"}
          </Button>
        </div>
      )}
    </div>
  );
}
