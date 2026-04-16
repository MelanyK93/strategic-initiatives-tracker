import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format, parseISO, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isSameDay } from "date-fns";
import { ChevronLeft, ChevronRight, Plus, FileText, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { jsPDF } from "jspdf";

export default function Minutas() {
  const queryClient = useQueryClient();
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState(() => today);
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

  const getMinutasForDay = (day) =>
    minutas.filter((m) => {
      if (!m || !m.date || typeof m.date !== "string") return false;
      try { return isSameDay(parseISO(m.date), day); } catch { return false; }
    });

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

  const handleDownloadPDF = (minuta) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 15;
    const maxWidth = pageWidth - margin * 2;
    let y = 20;

    const addText = (text, fontSize, bold = false, color = [30, 30, 30]) => {
      doc.setFontSize(fontSize);
      doc.setFont("helvetica", bold ? "bold" : "normal");
      doc.setTextColor(...color);
      const lines = doc.splitTextToSize(text, maxWidth);
      lines.forEach((line) => {
        if (y > 275) { doc.addPage(); y = 20; }
        doc.text(line, margin, y);
        y += fontSize * 0.5;
      });
      y += 3;
    };

    // Header
    addText(minuta.title, 16, true, [60, 80, 200]);
    addText(minuta.date ? format(parseISO(minuta.date), "MMMM d, yyyy") : "", 11, false, [100, 100, 120]);
    y += 4;

    if (minuta.decisions?.length > 0) {
      addText("DECISIONS", 12, true, [60, 80, 200]);
      minuta.decisions.forEach((d) => addText(`• ${d}`, 10));
      y += 2;
    }

    if (minuta.open_questions?.length > 0) {
      addText("OPEN QUESTIONS", 12, true, [180, 120, 30]);
      minuta.open_questions.forEach((q) => addText(`? ${q}`, 10));
      y += 2;
    }

    if (minuta.agenda_notes) {
      addText("MEETING NOTES", 12, true, [80, 80, 80]);
      minuta.agenda_notes.split("\n").forEach((line) => {
        if (line.trim() === "") { y += 3; return; }
        addText(line, 9);
      });
    }

    doc.save(`Meeting_Summary_${minuta.date}.pdf`);
  };

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto p-6 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Meeting Summary</h1>
          <p className="text-sm text-slate-500 mt-0.5">Click a date to view or add meeting notes</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
          {/* Compact Calendar */}
          <div className="lg:col-span-1 bg-white rounded-xl border border-slate-200 p-3 self-start">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xs font-semibold text-slate-700">{format(currentMonth, "MMM yyyy")}</h2>
              <div className="flex gap-0.5">
                <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))} className="p-1 hover:bg-slate-100 rounded">
                  <ChevronLeft className="w-3 h-3 text-slate-500" />
                </button>
                <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))} className="p-1 hover:bg-slate-100 rounded">
                  <ChevronRight className="w-3 h-3 text-slate-500" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 mb-1">
              {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map((d) => (
                <div key={d} className="text-center text-[9px] font-medium text-slate-400 py-0.5">{d[0]}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-0.5">
              {Array.from({ length: startPadding }, (_, i) => <div key={`pad-${i}`} />)}
              {days.map((day, idx) => {
                if (!day || !(day instanceof Date) || isNaN(day.getTime())) return <div key={`invalid-${idx}`} />;
                const hasMins = getMinutasForDay(day).length > 0;
                const isSelected = selectedDate instanceof Date && !isNaN(selectedDate.getTime()) && isSameDay(day, selectedDate);
                const isToday = isSameDay(day, today);
                const label = format(day, "d");
                return (
                  <button
                    key={`day-${idx}`}
                    onClick={() => { setSelectedDate(day); setShowForm(false); }}
                    className={cn(
                      "relative flex flex-col items-center justify-center h-7 w-full rounded text-[11px] transition-colors",
                      isSelected ? "bg-indigo-600 text-white" : isToday ? "bg-indigo-50 text-indigo-700 font-semibold" : "hover:bg-slate-50 text-slate-600"
                    )}
                  >
                    {label}
                    {hasMins && <span className={cn("absolute bottom-0.5 w-1 h-1 rounded-full", isSelected ? "bg-white" : "bg-indigo-400")} />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Meeting Notes - Main Area */}
          <div className="lg:col-span-3 space-y-4">
            {/* Header for selected date */}
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-800">
                {selectedDate ? format(selectedDate, "MMMM d, yyyy") : "Select a date"}
              </h2>
              {selectedDate && (
                <Button size="sm" variant="outline" onClick={() => setShowForm(!showForm)} className="text-xs">
                  <Plus className="w-3.5 h-3.5 mr-1" /> Add Notes
                </Button>
              )}
            </div>

            {/* Add Form */}
            {showForm && (
              <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                <h3 className="font-semibold text-slate-700 text-sm">New Meeting Notes</h3>
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">Title *</Label>
                  <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Meeting title" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label className="text-xs text-slate-500">Decisions (one per line)</Label>
                    <Textarea value={form.decisions} onChange={(e) => setForm({ ...form, decisions: e.target.value })} rows={4} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-slate-500">Open Questions (one per line)</Label>
                    <Textarea value={form.open_questions} onChange={(e) => setForm({ ...form, open_questions: e.target.value })} rows={4} />
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">Meeting Notes</Label>
                  <Textarea value={form.agenda_notes} onChange={(e) => setForm({ ...form, agenda_notes: e.target.value })} rows={6} />
                </div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={handleSave} disabled={!form.title || createMutation.isPending} className="bg-indigo-600 hover:bg-indigo-700">
                    {createMutation.isPending ? "Saving..." : "Save"}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
                </div>
              </div>
            )}

            {/* Notes Display */}
            {selectedMinutas.length === 0 && !showForm ? (
              <div className="bg-white rounded-xl border border-slate-200 flex flex-col items-center justify-center py-16 text-center">
                <FileText className="w-12 h-12 text-slate-200 mb-3" />
                <p className="text-slate-400 text-sm">No meeting notes for this date</p>
                <Button size="sm" variant="outline" className="mt-3 text-xs" onClick={() => setShowForm(true)}>
                  <Plus className="w-3.5 h-3.5 mr-1" /> Add Notes
                </Button>
              </div>
            ) : (
              <div className="space-y-5">
                {selectedMinutas.filter((m) => m && m.id).map((m) => (
                  <MinutaCard key={m.id} minuta={m} onDownload={handleDownloadPDF} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function MinutaCard({ minuta, onDownload }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      {/* Title bar */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
        <div>
          <h3 className="font-bold text-slate-800 text-base">{minuta.title}</h3>
          <p className="text-xs text-slate-400 mt-0.5">{minuta.date ? format(parseISO(minuta.date), "MMMM d, yyyy") : ""}</p>
        </div>
        <Button size="sm" variant="outline" onClick={() => onDownload(minuta)} className="text-xs gap-1.5 border-indigo-200 text-indigo-600 hover:bg-indigo-50">
          <Download className="w-3.5 h-3.5" /> Download PDF
        </Button>
      </div>

      <div className="p-6 space-y-6">
        {Array.isArray(minuta.decisions) && minuta.decisions.length > 0 && (
          <div>
            <h4 className="text-xs font-bold text-indigo-600 uppercase tracking-widest mb-3">Decisions</h4>
            <ul className="space-y-2">
              {minuta.decisions.map((d, i) => (
                <li key={i} className="flex gap-3 text-sm text-slate-700">
                  <span className="text-indigo-400 font-bold mt-0.5 flex-shrink-0">•</span>
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {Array.isArray(minuta.open_questions) && minuta.open_questions.length > 0 && (
          <div>
            <h4 className="text-xs font-bold text-amber-600 uppercase tracking-widest mb-3">Open Questions</h4>
            <ul className="space-y-2">
              {minuta.open_questions.map((q, i) => (
                <li key={i} className="flex gap-3 text-sm text-slate-700">
                  <span className="text-amber-500 font-bold mt-0.5 flex-shrink-0">?</span>
                  <span>{q}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {minuta.agenda_notes && (
          <div>
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Meeting Notes</h4>
            <div className="space-y-1">
              {minuta.agenda_notes.split("\n").map((line, i) => {
                if (!line.trim()) return <div key={i} className="h-2" />;
                // Bold headings (lines that don't start with a common word pattern — short lines without period)
                const isHeading = line.length < 60 && !line.startsWith(" ") && line.split(" ").length <= 6;
                return (
                  <p key={i} className={cn("text-sm leading-relaxed", isHeading ? "font-semibold text-slate-800 mt-3" : "text-slate-600")}>
                    {line}
                  </p>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}