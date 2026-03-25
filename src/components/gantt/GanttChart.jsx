import React, { useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/initiatives/StatusBadge";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

const TIMELINE_NORMALIZE = {
  "Feb 28th": "February",
  "Feb.": "February",
  "IQ": "Q1",
  "IIQ": "Q2",
};

export function normalizeTimeline(t) {
  return TIMELINE_NORMALIZE[t] || t;
}

const PERIODS = {
  "February": { order: 1, label: "February", color: "#818cf8" },
  "Q1": { order: 2, label: "Q1", color: "#6366f1" },
  "Q2": { order: 3, label: "Q2", color: "#4f46e5" },
  "Q3": { order: 4, label: "Q3", color: "#4338ca" },
  "Q4": { order: 5, label: "Q4", color: "#3730a3" },
  "S1": { order: 6, label: "S1", color: "#312e81" },
  "S2": { order: 7, label: "S2", color: "#1e1b4b" },
};

export default function GanttChart({ initiatives }) {
  const grouped = useMemo(() => {
    const groups = {};
    initiatives.forEach((init) => {
      const period = normalizeTimeline(init.timeline || "Sin definir");
      if (!groups[period]) {
        groups[period] = [];
      }
      groups[period].push(init);
    });
    return Object.entries(groups)
      .map(([period, items]) => ({
        period,
        items,
        config: PERIODS[period] || { order: 999, label: period, color: "#94a3b8" },
      }))
      .sort((a, b) => a.config.order - b.config.order);
  }, [initiatives]);

  const maxItems = Math.max(...grouped.map((g) => g.items.length), 1);

  return (
    <Card className="border-0 shadow-sm p-6 overflow-x-auto">
      <h2 className="text-lg font-semibold text-slate-800 mb-6">Diagrama de Gantt</h2>
      
      <div className="min-w-[800px]">
        {/* Timeline header */}
        <div className="flex gap-2 mb-4 pb-3 border-b border-slate-200">
          {grouped.map((group, idx) => (
            <div
              key={idx}
              className="flex-1 text-center"
              style={{ minWidth: "120px" }}
            >
              <div className="text-xs font-semibold text-slate-600 mb-1">{group.config.label}</div>
              <div className="text-[10px] text-slate-400">{group.items.length} iniciativas</div>
            </div>
          ))}
        </div>

        {/* Gantt bars */}
        <div className="space-y-3">
          {Array.from({ length: maxItems }).map((_, rowIdx) => (
            <div key={rowIdx} className="flex gap-2">
              {grouped.map((group, colIdx) => {
                const initiative = group.items[rowIdx];
                return (
                  <div
                    key={colIdx}
                    className="flex-1"
                    style={{ minWidth: "120px" }}
                  >
                    {initiative ? (
                      <Link to={createPageUrl("InitiativeDetail") + `?id=${initiative.id}`}>
                        <div
                          className="p-2 rounded-lg border-l-4 hover:shadow-md transition-all cursor-pointer group"
                          style={{
                            borderLeftColor: group.config.color,
                            backgroundColor: `${group.config.color}10`,
                          }}
                        >
                          <div className="text-[10px] font-semibold text-slate-700 line-clamp-2 mb-1 group-hover:text-indigo-600">
                            {initiative.title}
                          </div>
                          <div className="flex items-center gap-1">
                            <StatusBadge status={initiative.status} />
                          </div>
                        </div>
                      </Link>
                    ) : (
                      <div className="h-full" />
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-3 mt-6 pt-4 border-t border-slate-200">
          <div className="text-xs text-slate-500 font-medium">Períodos:</div>
          {grouped.map((group, idx) => (
            <div key={idx} className="flex items-center gap-1.5">
              <div
                className="w-3 h-3 rounded"
                style={{ backgroundColor: group.config.color }}
              />
              <span className="text-xs text-slate-600">{group.config.label}</span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}