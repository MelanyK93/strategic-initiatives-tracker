import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format, parseISO, isSameMonth, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isSameDay } from "date-fns";
import { ChevronLeft, ChevronRight, Plus, X, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export default function Minutas() {
  const queryClient = useQueryClient();
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", decisions: "", open_questions: "", agenda_notes: "" });

  const { data: minutas = [], isLoading } = useQuery({
    queryKey: ["minutas"],
    queryFn: () => base44.entities.Minuta.list("-date", 200),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Minuta.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["minutas"] });
      setShowForm(false);
      setForm({ title: "", decisions: "", open_questions: "", agenda_notes: "" });
    },
  });

  const days = eachDayOfInterval({ start: startOfMonth(currentMonth), end: endOfMonth(currentMonth) });
  const startPadding = getDay(startOfMonth(currentMonth));

  const getMinutasForDay = (day) => minutas.filter((m) => m.date && isSameDay(parseISO(m.date), day));

  const selectedMinutas = selectedDate ? getMinutasForDay(selectedDate) : [];

  const handleSave = () => {
    if (!selectedDate || !form.title) return;
    createMutation.mutate({
      date: format(selectedDate, "yyyy-MM-dd"),
      title: form.title,
      decisions: form.decisions ? form.decisions.split("\n").filter(Boolean) : [],
      open_questions: form.open_questions ? form.open_questions.split("\n").filter(Boolean) : [],
      agenda_notes: form.agenda_notes,
    });
  };

  const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto p-6 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Meeting Minutes</h1>
          <p className="text-sm text-slate-500 mt-1">Click on a date to view or add meeting notes</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calendar */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-800">{format(currentMonth, "MMMM yyyy")}</h2>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={prevMonth}><ChevronLeft className="w-4 h-4" /></Button>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={nextMonth}><ChevronRight className="w-4 h-4" /></Button>
              </div>
            </div>

            <div className="grid grid-cols-7 mb-2">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <div key={d} className="text-center text-xs font-medium text-slate-400 py-1">{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {[...Array(startPadding)].map((_, i) => <div key={`pad-${i}`} />)}
              {days.map((day) => {
                const dayMinutas = getMinutasForDay(day);
                const isSelected = selectedDate && isSameDay(day, selectedDate);
                const isToday = isSameDay(day, today);
                return (
                  <button
                    key={day.toISOString()}
                    onClick={() => { setSelectedDate(day); setShowForm(false); }}
                    className={cn(
                      "relative aspect-square flex flex-col items-center justify-start pt-1 rounded-lg text-sm transition-colors",
                      isSelected ? "bg-indigo-600 text-white" : isToday ? "bg-indigo-50 text-indigo-700 font-semibold" : "hover:bg-slate-50 text-slate-700"
                    )}
                  >
                    <span>{format(day, "d")}</span>
                    {dayMinutas.length > 0 && (
                      <span className={cn("w-1.5 h-1.5 rounded-full mt-0.5", isSelected ? "bg-white" : "bg-indigo-500")} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Side Panel */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            {!selectedDate ? (
              <div className="flex flex-col items-center justify-center h-48 text-center">
                <FileText className="w-10 h-10 text-slate-200 mb-3" />
                <p className="text-sm text-slate-400">Select a date to view minutes</p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-slate-800 text-sm">{format(selectedDate, "MMMM d, yyyy")}</h3>
                  <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => setShowForm(!showForm)}>
                    <Plus className="w-3 h-3 mr-1" /> Add
                  </Button>
                </div>

                {showForm && (
                  <div className="space-y-3 border-t pt-3">
                    <div className="space-y-1">
                      <Label className="text-xs text-slate-500">Title *</Label>
                      <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Meeting title" className="text-sm" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-slate-500">Decisions (one per line)</Label>
                      <Textarea value={form.decisions} onChange={(e) => setForm({ ...form, decisions: e.target.value })} rows={3} className="text-sm" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-slate-500">Open Questions (one per line)</Label>
                      <Textarea value={form.open_questions} onChange={(e) => setForm({ ...form, open_questions: e.target.value })} rows={3} className="text-sm" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-slate-500">Meeting Notes</Label>
                      <Textarea value={form.agenda_notes} onChange={(e) => setForm({ ...form, agenda_notes: e.target.value })} rows={5} className="text-sm" />
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={handleSave} disabled={!form.title || createMutation.isPending} className="bg-indigo-600 hover:bg-indigo-700 text-xs">
                        {createMutation.isPending ? "Saving..." : "Save"}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setShowForm(false)} className="text-xs">Cancel</Button>
                    </div>
                  </div>
                )}

                {selectedMinutas.length === 0 && !showForm && (
                  <p className="text-xs text-slate-400 text-center py-4">No minutes for this date</p>
                )}

                <div className="space-y-4 max-h-[500px] overflow-y-auto">
                  {selectedMinutas.map((m) => (
                    <MinutaCard key={m.id} minuta={m} />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function MinutaCard({ minuta }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="border border-slate-100 rounded-lg p-3 space-y-2">
      <button onClick={() => setExpanded(!expanded)} className="w-full text-left">
        <h4 className="font-semibold text-slate-800 text-sm">{minuta.title}</h4>
      </button>
      {expanded && (
        <>
          {minuta.decisions?.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wider mb-1">Decisions</p>
              <ul className="space-y-1">
                {minuta.decisions.map((d, i) => (
                  <li key={i} className="text-xs text-slate-600 flex gap-2"><span className="text-indigo-400 mt-0.5">•</span>{d}</li>
                ))}
              </ul>
            </div>
          )}
          {minuta.open_questions?.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-amber-600 uppercase tracking-wider mb-1">Open Questions</p>
              <ul className="space-y-1">
                {minuta.open_questions.map((q, i) => (
                  <li key={i} className="text-xs text-slate-600 flex gap-2"><span className="text-amber-400 mt-0.5">?</span>{q}</li>
                ))}
              </ul>
            </div>
          )}
          {minuta.agenda_notes && (
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Meeting Notes</p>
              <p className="text-xs text-slate-600 whitespace-pre-wrap leading-relaxed">{minuta.agenda_notes}</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}