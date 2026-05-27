import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Search, X } from "lucide-react";
import { createPageUrl } from "@/utils";
import { StatusBadge } from "@/components/initiatives/StatusBadge";
import { normalizeTimeline } from "@/components/gantt/GanttChart";

export default function GlobalSearch({ onClose }) {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);
  const navigate = useNavigate();

  const { data: initiatives = [] } = useQuery({
    queryKey: ["initiatives"],
    queryFn: () => base44.entities.Initiative.list("-created_date", 200),
  });

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const results = query.trim().length < 2 ? [] : initiatives.filter((i) => {
    const q = query.toLowerCase();
    return (
      i.title?.toLowerCase().includes(q) ||
      i.action?.toLowerCase().includes(q) ||
      i.responsible?.toLowerCase().includes(q) ||
      i.area?.toLowerCase().includes(q) ||
      i.country?.toLowerCase().includes(q)
    );
  }).slice(0, 8);

  const handleSelect = (id) => {
    navigate(createPageUrl("InitiativeDetail") + "?id=" + id);
    onClose();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape") onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-100">
          <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search initiatives, areas, responsibles..."
            className="flex-1 text-sm outline-none text-slate-800 placeholder:text-slate-400"
          />
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results */}
        {query.trim().length >= 2 && (
          <div className="max-h-80 overflow-y-auto divide-y divide-slate-50">
            {results.length === 0 ? (
              <p className="text-center text-sm text-slate-400 py-8">No results found</p>
            ) : (
              results.map((i) => (
                <button
                  key={i.id}
                  onClick={() => handleSelect(i.id)}
                  className="w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{i.title}</p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {[i.area, i.country, normalizeTimeline(i.timeline)].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                    <StatusBadge status={i.status} />
                  </div>
                </button>
              ))
            )}
          </div>
        )}

        {query.trim().length < 2 && (
          <p className="text-center text-xs text-slate-400 py-6">Type at least 2 characters to search</p>
        )}

        <div className="px-4 py-2 border-t border-slate-100 bg-slate-50">
          <p className="text-[10px] text-slate-400">Press <kbd className="px-1 py-0.5 bg-white border border-slate-200 rounded text-[10px]">Esc</kbd> to close</p>
        </div>
      </div>
    </div>
  );
}