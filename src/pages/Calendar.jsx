import React, { useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar as CalendarIcon, Clock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { StatusBadge, PriorityBadge } from "@/components/initiatives/StatusBadge";

const PERIODS = [
  { key: "February", label: "Febrero", month: 2 },
  { key: "Feb.", label: "Febrero", month: 2 },
  { key: "Feb 28th", label: "Febrero 28", month: 2 },
  { key: "Q1", label: "Q1 (Ene-Mar)", month: 3 },
  { key: "IQ", label: "Q1 (Ene-Mar)", month: 3 },
  { key: "IIQ", label: "Q2 (Abr-Jun)", month: 6 },
  { key: "Q2", label: "Q2 (Abr-Jun)", month: 6 },
  { key: "S1", label: "S1 (Ene-Jun)", month: 6 },
  { key: "S2", label: "S2 (Jul-Dic)", month: 12 },
];

export default function Calendar() {
  const { data: initiatives = [], isLoading } = useQuery({
    queryKey: ["initiatives"],
    queryFn: () => base44.entities.Initiative.list("-created_date", 200),
  });

  const grouped = useMemo(() => {
    const groups = {};
    
    PERIODS.forEach((period) => {
      const key = period.label;
      if (!groups[key]) {
        groups[key] = {
          label: period.label,
          month: period.month,
          items: [],
        };
      }
    });

    initiatives.forEach((init) => {
      const period = PERIODS.find((p) => p.key === init.timeline);
      if (period) {
        const key = period.label;
        if (groups[key]) {
          groups[key].items.push(init);
        }
      } else if (init.timeline) {
        if (!groups[init.timeline]) {
          groups[init.timeline] = {
            label: init.timeline,
            month: 999,
            items: [],
          };
        }
        groups[init.timeline].items.push(init);
      } else {
        if (!groups["Sin definir"]) {
          groups["Sin definir"] = {
            label: "Sin definir",
            month: 1000,
            items: [],
          };
        }
        groups["Sin definir"].items.push(init);
      }
    });

    return Object.values(groups)
      .filter((g) => g.items.length > 0)
      .sort((a, b) => a.month - b.month);
  }, [initiatives]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50/50 p-6">
        <div className="max-w-7xl mx-auto space-y-4">
          <Skeleton className="h-10 w-64" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-64" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center">
            <CalendarIcon className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Vista de Calendario</h1>
            <p className="text-sm text-slate-500">Iniciativas organizadas por período de ejecución</p>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {grouped.map((group, idx) => (
            <Card key={idx} className="border-0 shadow-sm overflow-hidden">
              <div className="bg-gradient-to-br from-indigo-50 to-violet-50 p-4 border-b border-indigo-100">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-slate-800">{group.label}</h3>
                  <Badge variant="secondary" className="bg-white/80 text-indigo-600 border-0">
                    {group.items.length}
                  </Badge>
                </div>
              </div>
              
              <div className="p-4 space-y-2 max-h-[400px] overflow-y-auto">
                {group.items.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-4">Sin iniciativas</p>
                ) : (
                  group.items.map((initiative) => (
                    <Link
                      key={initiative.id}
                      to={createPageUrl("InitiativeDetail") + `?id=${initiative.id}`}
                    >
                      <div className="p-3 rounded-lg bg-white border border-slate-100 hover:border-indigo-200 hover:shadow-sm transition-all cursor-pointer group">
                        <div className="flex items-start gap-2 mb-2">
                          <Clock className="w-3 h-3 text-slate-400 mt-0.5 flex-shrink-0" />
                          <h4 className="text-xs font-semibold text-slate-700 line-clamp-2 group-hover:text-indigo-600">
                            {initiative.title}
                          </h4>
                        </div>
                        
                        <div className="flex items-center gap-2 flex-wrap">
                          <StatusBadge status={initiative.status} />
                          <PriorityBadge priority={initiative.priority} />
                        </div>
                        
                        {initiative.responsible && (
                          <p className="text-[10px] text-slate-500 mt-2">
                            👤 {initiative.responsible}
                          </p>
                        )}

                        {/* Progress bar */}
                        <div className="mt-2">
                          <div className="h-1 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all"
                              style={{ width: `${initiative.progress || 0}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}