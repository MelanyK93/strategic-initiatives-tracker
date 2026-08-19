import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

const isUrl = (s) => typeof s === "string" && /^https?:\/\//.test(s);

export default function MinutaDetail() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  const { data: minuta, isLoading } = useQuery({
    queryKey: ["minuta", id],
    queryFn: () => base44.entities.Minuta.get(id),
    enabled: !!id,
  });

  const notesIsUrl = isUrl(minuta?.agenda_notes);
  const { data: fetchedNotes } = useQuery({
    queryKey: ["minutaNotes", minuta?.agenda_notes],
    queryFn: async () => {
      const res = await fetch(minuta.agenda_notes);
      return res.text();
    },
    enabled: notesIsUrl,
  });

  const notesText = notesIsUrl ? fetchedNotes : minuta?.agenda_notes;

  if (!id) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-slate-500 text-sm">
        No meeting summary specified.
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-48 rounded-xl" />
      </div>
    );
  }

  if (!minuta) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-slate-500 text-sm">
        Meeting summary not found.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-4">
        <Link to="/Minutas" className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-indigo-600">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Meeting Summary
        </Link>

        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50">
            <h1 className="font-bold text-slate-800 text-lg">{minuta.title}</h1>
            <p className="text-xs text-slate-400 mt-0.5">
              {minuta.date ? format(parseISO(minuta.date), "MMMM d, yyyy") : ""}
            </p>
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
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Meeting Notes</h4>
                  {notesIsUrl && (
                    <a href={minuta.agenda_notes} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-700">
                      <ExternalLink className="w-3 h-3" /> Open full notes
                    </a>
                  )}
                </div>
                {notesIsUrl && !fetchedNotes ? (
                  <Skeleton className="h-40" />
                ) : (
                  <div className="space-y-1">
                    {(notesText || "").split("\n").map((line, i) => {
                      if (!line.trim()) return <div key={i} className="h-2" />;
                      const isHeading = line.length < 60 && !line.startsWith(" ") && line.split(" ").length <= 6;
                      return (
                        <p key={i} className={cn("text-sm leading-relaxed", isHeading ? "font-semibold text-slate-800 mt-3" : "text-slate-600")}>
                          {line}
                        </p>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}