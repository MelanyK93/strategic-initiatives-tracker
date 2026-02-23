import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Target, CheckCircle2, AlertTriangle, Clock, LayoutGrid, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import StatCard from "@/components/dashboard/StatCard";
import StatusChart from "@/components/dashboard/StatusChart";
import TimelineChart from "@/components/dashboard/TimelineChart";
import FilterBar from "@/components/initiatives/FilterBar";
import InitiativeCard from "@/components/initiatives/InitiativeCard";

export default function Dashboard() {
  const [view, setView] = useState("grid");
  const [filters, setFilters] = useState({
    search: "",
    status: "all",
    priority: "all",
    area: "all",
    country: "all",
    timeline: "all",
  });

  const { data: initiatives = [], isLoading } = useQuery({
    queryKey: ["initiatives"],
    queryFn: () => base44.entities.Initiative.list("-created_date", 200),
  });

  const areas = useMemo(() => [...new Set(initiatives.map((i) => i.area).filter(Boolean))].sort(), [initiatives]);
  const countries = useMemo(() => [...new Set(initiatives.map((i) => i.country).filter(Boolean))].sort(), [initiatives]);
  const timelines = useMemo(() => [...new Set(initiatives.map((i) => i.timeline).filter(Boolean))].sort(), [initiatives]);

  const filtered = useMemo(() => {
    return initiatives.filter((i) => {
      const search = filters.search.toLowerCase();
      const matchSearch = !search ||
        i.title?.toLowerCase().includes(search) ||
        i.action?.toLowerCase().includes(search) ||
        i.responsible?.toLowerCase().includes(search) ||
        i.area?.toLowerCase().includes(search) ||
        i.country?.toLowerCase().includes(search);
      const matchStatus = filters.status === "all" || i.status === filters.status;
      const matchPriority = filters.priority === "all" || i.priority === filters.priority;
      const matchArea = filters.area === "all" || i.area === filters.area;
      const matchCountry = filters.country === "all" || i.country === filters.country;
      const matchTimeline = filters.timeline === "all" || i.timeline === filters.timeline;
      return matchSearch && matchStatus && matchPriority && matchArea && matchCountry && matchTimeline;
    });
  }, [initiatives, filters]);

  const stats = useMemo(() => ({
    total: initiatives.length,
    completed: initiatives.filter((i) => i.status === "completed").length,
    atRisk: initiatives.filter((i) => i.status === "at_risk" || i.status === "blocked").length,
    inProgress: initiatives.filter((i) => i.status === "in_progress").length,
  }), [initiatives]);

  if (isLoading) {
    return (
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Skeleton className="h-72 rounded-xl" />
          <Skeleton className="h-72 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-800">LATAM Action Plan 2026</h1>
          <p className="text-sm text-slate-500 mt-1">LT Meeting Salvador — Seguimiento de iniciativas estratégicas</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total" value={stats.total} icon={Target} color="bg-indigo-500" />
          <StatCard label="En progreso" value={stats.inProgress} icon={Clock} color="bg-blue-500" />
          <StatCard label="Completadas" value={stats.completed} icon={CheckCircle2} color="bg-emerald-500" />
          <StatCard label="En riesgo" value={stats.atRisk} icon={AlertTriangle} color="bg-amber-500" />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <StatusChart initiatives={initiatives} />
          <TimelineChart initiatives={initiatives} />
        </div>

        {/* Filters & List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-800">Iniciativas ({filtered.length})</h2>
            <div className="flex gap-1 bg-white rounded-lg border border-slate-200 p-0.5">
              <Button
                variant={view === "grid" ? "default" : "ghost"}
                size="sm"
                onClick={() => setView("grid")}
                className={view === "grid" ? "bg-slate-800 text-white h-7 w-7 p-0" : "h-7 w-7 p-0 text-slate-400"}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </Button>
              <Button
                variant={view === "list" ? "default" : "ghost"}
                size="sm"
                onClick={() => setView("list")}
                className={view === "list" ? "bg-slate-800 text-white h-7 w-7 p-0" : "h-7 w-7 p-0 text-slate-400"}
              >
                <List className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>

          <FilterBar
            filters={filters}
            setFilters={setFilters}
            areas={areas}
            countries={countries}
            timelines={timelines}
          />

          {filtered.length === 0 ? (
            <div className="text-center py-16">
              <Target className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">No se encontraron iniciativas con los filtros seleccionados</p>
            </div>
          ) : (
            <div className={view === "grid"
              ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
              : "space-y-3"
            }>
              {filtered.map((initiative) => (
                <InitiativeCard key={initiative.id} initiative={initiative} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}