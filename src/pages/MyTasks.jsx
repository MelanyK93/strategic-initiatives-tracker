import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { User, CheckCircle2, Clock, AlertTriangle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import StatCard from "@/components/dashboard/StatCard";
import FilterBar from "@/components/initiatives/FilterBar";
import InitiativeCard from "@/components/initiatives/InitiativeCard";

export default function MyTasks() {
  const [filters, setFilters] = useState({
    search: "",
    status: [],
    priority: [],
    area: [],
    country: [],
    timeline: [],
  });

  const { data: user } = useQuery({
    queryKey: ["currentUser"],
    queryFn: () => base44.auth.me(),
  });

  const { data: initiatives = [], isLoading } = useQuery({
    queryKey: ["myInitiatives"],
    queryFn: async () => {
      const currentUser = await base44.auth.me();
      const all = await base44.entities.Initiative.list("-created_date", 200);
      return all.filter((i) => i.assigned_to === currentUser.email);
    },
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
      const matchStatus = !filters.status?.length || filters.status.includes(i.status);
      const matchPriority = !filters.priority?.length || filters.priority.includes(i.priority);
      const matchArea = !filters.area?.length || filters.area.includes(i.area);
      const matchCountry = !filters.country?.length || filters.country.includes(i.country);
      const matchTimeline = !filters.timeline?.length || filters.timeline.includes(i.timeline);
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
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center">
            <User className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">My Tasks</h1>
            <p className="text-sm text-slate-500">Initiatives assigned to {user?.full_name || user?.email}</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Assigned" value={stats.total} icon={User} color="bg-indigo-500" />
          <StatCard label="In Progress" value={stats.inProgress} icon={Clock} color="bg-blue-500" />
          <StatCard label="Completed" value={stats.completed} icon={CheckCircle2} color="bg-emerald-500" />
          <StatCard label="At Risk" value={stats.atRisk} icon={AlertTriangle} color="bg-amber-500" />
        </div>

        {/* Filters & List */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-800">My initiatives ({filtered.length})</h2>

          <FilterBar
            filters={filters}
            setFilters={setFilters}
            areas={areas}
            countries={countries}
            timelines={timelines}
          />

          {filtered.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-xl border border-slate-100">
              <User className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">
                {initiatives.length === 0
                  ? "You have no initiatives assigned yet"
                  : "No initiatives found with the selected filters"}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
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