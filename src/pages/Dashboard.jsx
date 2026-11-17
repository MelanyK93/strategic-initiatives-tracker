import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Target, CheckCircle2, AlertTriangle, Clock, Download, Layers } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import StatCard from "@/components/dashboard/StatCard";
import ProgressGauge from "@/components/dashboard/ProgressGauge";
import AlertSection from "@/components/dashboard/AlertSection";
import GroupedInitiativesTable from "@/components/dashboard/GroupedInitiativesTable";
import FilterBar from "@/components/initiatives/FilterBar";
import CreateInitiativeModal from "@/components/initiatives/CreateInitiativeModal";
import { normalizeResponsible } from "@/lib/responsibleNormalizer";
import { normalizeTimeline } from "@/components/gantt/GanttChart";

const GROUP_OPTIONS = [
  { value: "none", label: "No grouping" },
  { value: "area", label: "By Area" },
  { value: "responsible", label: "By Responsible" },
  { value: "status", label: "By Status" },
  { value: "timeline", label: "By Timeline" },
];

export default function Dashboard() {
  const [showCreate, setShowCreate] = useState(false);
  const [groupBy, setGroupBy] = useState("none");
  const [filters, setFilters] = useState({ search: "", status: [], priority: [], area: [], country: [], timeline: [] });

  const { data: initiatives = [], isLoading } = useQuery({
    queryKey: ["initiatives"],
    queryFn: () => base44.entities.Initiative.list("-created_date", 500),
  });

  const areas = useMemo(() => [...new Set(initiatives.map((i) => i.area).filter(Boolean))].sort(), [initiatives]);
  const countries = useMemo(() => [...new Set(initiatives.map((i) => i.country).filter(Boolean))].sort(), [initiatives]);
  const timelines = useMemo(() => [...new Set(initiatives.map((i) => normalizeTimeline(i.timeline)).filter(Boolean))].sort(), [initiatives]);

  const filtered = useMemo(() => {
    return initiatives.filter((i) => {
      const search = filters.search.toLowerCase();
      const normResp = normalizeResponsible(i.responsible) || "";
      const matchSearch = !search ||
        i.title?.toLowerCase().includes(search) ||
        i.action?.toLowerCase().includes(search) ||
        i.responsible?.toLowerCase().includes(search) ||
        normResp.toLowerCase().includes(search) ||
        i.area?.toLowerCase().includes(search) ||
        i.country?.toLowerCase().includes(search);
      const matchStatus = !filters.status?.length || filters.status.includes(i.status);
      const matchPriority = !filters.priority?.length || filters.priority.includes(i.priority);
      const matchArea = !filters.area?.length || filters.area.includes(i.area);
      const matchCountry = !filters.country?.length || filters.country.includes(i.country);
      const matchTimeline = !filters.timeline?.length || filters.timeline.includes(normalizeTimeline(i.timeline));
      return matchSearch && matchStatus && matchPriority && matchArea && matchCountry && matchTimeline;
    });
  }, [initiatives, filters]);

  const stats = useMemo(() => ({
    total: initiatives.length,
    completed: initiatives.filter((i) => i.status === "completed").length,
    notStarted: initiatives.filter((i) => i.status === "not_started").length,
    inProgress: initiatives.filter((i) => i.status === "in_progress").length,
  }), [initiatives]);

  const handleExportExcel = () => {
    const STATUS_MAP = { not_started: 'Not Started', in_progress: 'In Progress', completed: 'Completed', at_risk: 'At Risk', blocked: 'Blocked' };
    const PRIORITY_MAP = { high: 'High', medium: 'Medium', low: 'Low' };
    const headers = ['Title', 'Action', 'Area', 'Country', 'Responsible', 'Status', 'Priority', 'Progress (%)', 'Timeline', 'Comments', 'Last Updated', 'Days Without Update', 'Last Note'];
    const today = new Date();
    const rows = filtered.map(i => {
      const log = [...(i.updates || [])].sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
      const lastUpdated = i.updated_date ? i.updated_date.slice(0, 10) : '';
      const daysSince = i.updated_date ? Math.floor((today - new Date(i.updated_date)) / 86400000) : '';
      return [
        i.title || '', i.action || '', i.area || '', i.country || '', i.responsible || '',
        STATUS_MAP[i.status] || i.status || '', PRIORITY_MAP[i.priority] || i.priority || '',
        i.progress || 0, i.timeline || '', i.comments || '', lastUpdated, daysSince, log[0]?.note || ''
      ];
    });
    const csvContent = [headers, ...rows].map(row =>
      row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')
    ).join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `LATAM_Iniciativas_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    a.remove();
  };

  if (isLoading) {
    return (
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Skeleton className="h-56 rounded-xl" />
          <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
          </div>
        </div>
        <Skeleton className="h-72 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">LATAM Action Plan 2026</h1>
            <p className="text-sm text-slate-500 mt-1">Strategic Tracking Dashboard</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setShowCreate(true)} size="sm" className="bg-indigo-600 hover:bg-indigo-700">+ New Action</Button>
            <Button onClick={handleExportExcel} disabled={filtered.length === 0} size="sm" variant="outline" className="border-emerald-600 text-emerald-700 hover:bg-emerald-50">
              <Download className="w-4 h-4 mr-2" /> CSV
            </Button>
          </div>
        </div>

        {/* Visual dashboard top row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <ProgressGauge initiatives={initiatives} />
          <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard label="Total" value={stats.total} icon={Target} color="bg-indigo-500" />
            <StatCard label="In Progress" value={stats.inProgress} icon={Clock} color="bg-blue-500" />
            <StatCard label="Not Started" value={stats.notStarted} icon={AlertTriangle} color="bg-slate-400" />
            <StatCard label="Completed" value={stats.completed} icon={CheckCircle2} color="bg-emerald-500" />
          </div>
        </div>

        <AlertSection initiatives={initiatives} />

        {/* Table section with group-by + multi-select filters */}
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h2 className="text-lg font-semibold text-slate-800">Initiatives ({filtered.length})</h2>
            <div className="flex items-center gap-2 flex-wrap">
              <Layers className="w-4 h-4 text-slate-400" />
              <span className="text-xs text-slate-500">Group by:</span>
              <div className="flex gap-1 flex-wrap">
                {GROUP_OPTIONS.map((o) => (
                  <button
                    key={o.value}
                    onClick={() => setGroupBy(o.value)}
                    className={cn(
                      "px-2.5 py-1 rounded-md text-xs font-medium transition-colors",
                      groupBy === o.value
                        ? "bg-indigo-600 text-white"
                        : "bg-white border border-slate-200 text-slate-600 hover:border-slate-300"
                    )}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <FilterBar filters={filters} setFilters={setFilters} areas={areas} countries={countries} timelines={timelines} />

          <GroupedInitiativesTable items={filtered} groupBy={groupBy} />
        </div>
      </div>
      {showCreate && <CreateInitiativeModal onClose={() => setShowCreate(false)} />}
    </div>
  );
}