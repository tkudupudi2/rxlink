"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format, startOfWeek, addDays, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday } from "date-fns";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight, Clock, CheckCircle2, XCircle, CalendarClock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type ViewMode = "day" | "week" | "month";

interface Appointment {
  id: string;
  scheduled_at: string;
  duration_minutes: number;
  status: string;
  notes: string | null;
  patient?: {
    id: string;
    user?: { name: string; email: string };
  };
}

export function DoctorSchedule({
  appointments: initialAppointments,
  doctorId,
}: {
  appointments: Appointment[];
  doctorId: string;
}) {
  const router = useRouter();
  const [view, setView] = useState<ViewMode>("week");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [appointments, setAppointments] = useState(initialAppointments);
  const [rescheduleId, setRescheduleId] = useState<string | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleTime, setRescheduleTime] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);

  const navigate = (dir: number) => {
    const d = new Date(currentDate);
    if (view === "day") d.setDate(d.getDate() + dir);
    else if (view === "week") d.setDate(d.getDate() + 7 * dir);
    else d.setMonth(d.getMonth() + dir);
    setCurrentDate(d);
  };

  const getAppointmentsForDay = (date: Date) =>
    appointments.filter((a) => isSameDay(new Date(a.scheduled_at), date));

  const statusColor: Record<string, string> = {
    scheduled: "bg-blue-100 text-blue-700",
    completed: "bg-green-100 text-green-700",
    cancelled: "bg-red-100 text-red-700",
  };

  const handleAction = async (appointmentId: string, action: string, scheduled_at?: string) => {
    setActionLoading(appointmentId);
    try {
      const res = await fetch("/api/doctor/appointments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appointmentId, action, scheduled_at }),
      });

      if (res.ok) {
        setAppointments((prev) =>
          prev.map((a) => {
            if (a.id !== appointmentId) return a;
            if (action === "complete") return { ...a, status: "completed" };
            if (action === "cancel") return { ...a, status: "cancelled" };
            if (action === "reschedule" && scheduled_at) return { ...a, scheduled_at };
            return a;
          })
        );
        setRescheduleId(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleReschedule = () => {
    if (!rescheduleId || !rescheduleDate || !rescheduleTime) return;
    const newTime = new Date(`${rescheduleDate}T${rescheduleTime}`).toISOString();
    handleAction(rescheduleId, "reschedule", newTime);
  };

  const renderDay = (date: Date) => {
    const dayAppts = getAppointmentsForDay(date);
    return (
      <div key={date.toISOString()} className="space-y-2">
        {dayAppts.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">
            No appointments
          </p>
        ) : (
          dayAppts.map((a) => (
            <div
              key={a.id}
              className="bg-white rounded-lg border border-gray-200 p-3"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-gray-900">
                  {a.patient?.user?.name || "Unknown Patient"}
                </span>
                <Badge className={statusColor[a.status] || "bg-gray-100"} variant="secondary">
                  {a.status}
                </Badge>
              </div>
              <div className="flex items-center gap-1 text-xs text-gray-500">
                <Clock className="w-3 h-3" />
                {format(new Date(a.scheduled_at), "h:mm a")} ·{" "}
                {a.duration_minutes}min
              </div>
              {a.status === "scheduled" && (
                <div className="flex items-center gap-1 mt-2 pt-2 border-t border-gray-100">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 text-xs text-green-600 hover:text-green-700 hover:bg-green-50"
                    onClick={() => handleAction(a.id, "complete")}
                    disabled={actionLoading === a.id}
                  >
                    <CheckCircle2 className="w-3 h-3 mr-1" /> Complete
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 text-xs text-amber-600 hover:text-amber-700 hover:bg-amber-50"
                    onClick={() => {
                      setRescheduleId(a.id);
                      setRescheduleDate(format(new Date(a.scheduled_at), "yyyy-MM-dd"));
                      setRescheduleTime(format(new Date(a.scheduled_at), "HH:mm"));
                    }}
                    disabled={actionLoading === a.id}
                  >
                    <CalendarClock className="w-3 h-3 mr-1" /> Reschedule
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                    onClick={() => handleAction(a.id, "cancel")}
                    disabled={actionLoading === a.id}
                  >
                    <XCircle className="w-3 h-3 mr-1" /> Cancel
                  </Button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    );
  };

  const renderWeekDayCompact = (date: Date) => {
    const dayAppts = getAppointmentsForDay(date);
    return (
      <div className="space-y-1">
        {dayAppts.length === 0 ? (
          <p className="text-xs text-gray-300 text-center py-4">—</p>
        ) : (
          dayAppts.map((a) => (
            <button
              key={a.id}
              onClick={() => setSelectedAppointment(a)}
              className="w-full text-left bg-gray-50 hover:bg-[#0891B2]/10 rounded-md p-2 transition-colors"
            >
              <p className="text-xs font-medium text-gray-900 truncate">
                {a.patient?.user?.name || "Unknown"}
              </p>
              <p className="text-[10px] text-gray-500">
                {format(new Date(a.scheduled_at), "h:mm a")}
              </p>
              <Badge className={`${statusColor[a.status] || "bg-gray-100"} text-[10px] mt-0.5`} variant="secondary">
                {a.status}
              </Badge>
            </button>
          ))
        )}
      </div>
    );
  };

  const renderWeek = () => {
    const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
    const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

    return (
      <div className="grid grid-cols-7 gap-3">
        {days.map((day) => (
          <div key={day.toISOString()} className="min-h-[200px]">
            <div
              className={`text-center mb-2 pb-2 border-b ${
                isToday(day) ? "text-[#0891B2] font-bold" : "text-gray-600"
              }`}
            >
              <p className="text-xs uppercase">{format(day, "EEE")}</p>
              <p className="text-lg">{format(day, "d")}</p>
            </div>
            {renderWeekDayCompact(day)}
          </div>
        ))}
      </div>
    );
  };

  const renderMonth = () => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
    const startDow = monthStart.getDay();

    return (
      <div className="grid grid-cols-7 gap-1">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d} className="text-center text-xs font-medium text-gray-500 py-2">
            {d}
          </div>
        ))}
        {Array.from({ length: startDow }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}
        {days.map((day) => {
          const count = getAppointmentsForDay(day).length;
          return (
            <button
              key={day.toISOString()}
              onClick={() => count > 0 && setSelectedDay(day)}
              className={`p-2 rounded-lg text-center min-h-[60px] ${
                isToday(day) ? "bg-[#0891B2]/10" : count > 0 ? "hover:bg-gray-50 cursor-pointer" : ""
              }`}
            >
              <p className={`text-sm ${isToday(day) ? "font-bold text-[#0891B2]" : "text-gray-700"}`}>
                {format(day, "d")}
              </p>
              {count > 0 && (
                <div className="mt-1 w-5 h-5 bg-[#0891B2] rounded-full flex items-center justify-center mx-auto">
                  <span className="text-[10px] text-white font-bold">{count}</span>
                </div>
              )}
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={() => navigate(-1)}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <h2 className="text-lg font-semibold text-gray-900 min-w-[200px] text-center">
            {view === "day" && format(currentDate, "EEEE, MMM d, yyyy")}
            {view === "week" && `Week of ${format(startOfWeek(currentDate, { weekStartsOn: 1 }), "MMM d, yyyy")}`}
            {view === "month" && format(currentDate, "MMMM yyyy")}
          </h2>
          <Button variant="outline" size="icon" onClick={() => navigate(1)}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
        <Tabs value={view} onValueChange={(v) => setView(v as ViewMode)}>
          <TabsList>
            <TabsTrigger value="day">Day</TabsTrigger>
            <TabsTrigger value="week">Week</TabsTrigger>
            <TabsTrigger value="month">Month</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-4">
        {view === "day" && renderDay(currentDate)}
        {view === "week" && renderWeek()}
        {view === "month" && renderMonth()}
      </div>

      {/* Appointment Detail Dialog (week view click) */}
      <Dialog open={!!selectedAppointment} onOpenChange={() => setSelectedAppointment(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Appointment Details</DialogTitle>
          </DialogHeader>
          {selectedAppointment && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <p className="font-medium text-gray-900">
                  {selectedAppointment.patient?.user?.name || "Unknown Patient"}
                </p>
                <Badge className={statusColor[selectedAppointment.status] || "bg-gray-100"} variant="secondary">
                  {selectedAppointment.status}
                </Badge>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Clock className="w-4 h-4" />
                {format(new Date(selectedAppointment.scheduled_at), "EEEE, MMM d, yyyy · h:mm a")} · {selectedAppointment.duration_minutes}min
              </div>
              {selectedAppointment.notes && (
                <p className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3">{selectedAppointment.notes}</p>
              )}
              {selectedAppointment.status === "scheduled" && (
                <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                  <Button
                    size="sm"
                    className="bg-green-600 hover:bg-green-700 text-white"
                    onClick={() => { handleAction(selectedAppointment.id, "complete"); setSelectedAppointment(null); }}
                    disabled={actionLoading === selectedAppointment.id}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Complete
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-amber-600 hover:text-amber-700"
                    onClick={() => {
                      setRescheduleId(selectedAppointment.id);
                      setRescheduleDate(format(new Date(selectedAppointment.scheduled_at), "yyyy-MM-dd"));
                      setRescheduleTime(format(new Date(selectedAppointment.scheduled_at), "HH:mm"));
                      setSelectedAppointment(null);
                    }}
                    disabled={actionLoading === selectedAppointment.id}
                  >
                    <CalendarClock className="w-3.5 h-3.5 mr-1" /> Reschedule
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-red-600 hover:text-red-700"
                    onClick={() => { handleAction(selectedAppointment.id, "cancel"); setSelectedAppointment(null); }}
                    disabled={actionLoading === selectedAppointment.id}
                  >
                    <XCircle className="w-3.5 h-3.5 mr-1" /> Cancel
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Day Detail Dialog (month view click) */}
      <Dialog open={!!selectedDay} onOpenChange={() => setSelectedDay(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {selectedDay && format(selectedDay, "EEEE, MMM d, yyyy")}
            </DialogTitle>
          </DialogHeader>
          {selectedDay && (
            <div className="space-y-2 pt-2 max-h-[400px] overflow-y-auto">
              {getAppointmentsForDay(selectedDay).map((a) => (
                <div key={a.id} className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-900">
                      {a.patient?.user?.name || "Unknown Patient"}
                    </span>
                    <Badge className={statusColor[a.status] || "bg-gray-100"} variant="secondary">
                      {a.status}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <Clock className="w-3 h-3" />
                    {format(new Date(a.scheduled_at), "h:mm a")} · {a.duration_minutes}min
                  </div>
                  {a.status === "scheduled" && (
                    <div className="flex items-center gap-1 mt-2 pt-2 border-t border-gray-100">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 text-xs text-green-600 hover:text-green-700 hover:bg-green-50"
                        onClick={() => handleAction(a.id, "complete")}
                        disabled={actionLoading === a.id}
                      >
                        <CheckCircle2 className="w-3 h-3 mr-1" /> Complete
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 text-xs text-amber-600 hover:text-amber-700 hover:bg-amber-50"
                        onClick={() => {
                          setRescheduleId(a.id);
                          setRescheduleDate(format(new Date(a.scheduled_at), "yyyy-MM-dd"));
                          setRescheduleTime(format(new Date(a.scheduled_at), "HH:mm"));
                          setSelectedDay(null);
                        }}
                        disabled={actionLoading === a.id}
                      >
                        <CalendarClock className="w-3 h-3 mr-1" /> Reschedule
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => handleAction(a.id, "cancel")}
                        disabled={actionLoading === a.id}
                      >
                        <XCircle className="w-3 h-3 mr-1" /> Cancel
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!rescheduleId} onOpenChange={() => setRescheduleId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reschedule Appointment</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <label className="text-sm font-medium text-gray-700">New Date</label>
              <Input
                type="date"
                value={rescheduleDate}
                onChange={(e) => setRescheduleDate(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">New Time</label>
              <Input
                type="time"
                value={rescheduleTime}
                onChange={(e) => setRescheduleTime(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setRescheduleId(null)}>
                Cancel
              </Button>
              <Button
                onClick={handleReschedule}
                disabled={!rescheduleDate || !rescheduleTime || !!actionLoading}
                className="bg-[#0891B2] hover:bg-[#0E7490] text-white"
              >
                {actionLoading ? "Saving..." : "Confirm"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
