import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Target, CheckCircle2, AlertTriangle, Clock, Download } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

import StatCard from "@/components/dashboard/StatCard";
import PerformanceCharts from "@/components/dashboard/PerformanceCharts";
import MonthGroup from "@/components/dashboard/MonthGroup";
import CreateInitiativeModal from "@/components/initiatives/CreateInitiativeModal";
import AreaHealthCards from "@/components/dashboard/AreaHealthCards";
import GlobalProgressBar from "@/components/dashboard/GlobalProgressBar";
import { format } from "date-fns";
import { normalizeResponsible } from "@/lib/responsibleNormalizer";
import { normalizeTimeline } from "@/components/gantt/GanttChart";
import FilterBar from "@/components/initiatives/FilterBar";

export default function Dashboard() {
  const [isExporting, setIsExporting] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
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
  const timelines = useMemo(() => [...new Set(initiatives.map((i) => normalizeTimeline(i.timeline)).filter(Boolean))].sort(), [initiatives]);

  const TIMELINE_ORDER = ["February", "Q1", "Q2", "S1", "S2", "Q3", "Q4", "Other"];

  const filtered = useMemo(() => {
    const result = initiatives.filter((i) => {
      const search = filters.search.toLowerCase();
      const normalizedResp = normalizeResponsible(i.responsible) || "";
      const matchSearch = !search ||
        i.title?.toLowerCase().includes(search) ||
        i.action?.toLowerCase().includes(search) ||
        i.responsible?.toLowerCase().includes(search) ||
        normalizedResp.toLowerCase().includes(search) ||
        i.area?.toLowerCase().includes(search) ||
        i.country?.toLowerCase().includes(search);
      const matchStatus = filters.status === "all" || i.status === filters.status;
      const matchPriority = filters.priority === "all" || i.priority === filters.priority;
      const matchArea = filters.area === "all" || i.area === filters.area;
      const matchCountry = filters.country === "all" || i.country === filters.country;
      const matchTimeline = filters.timeline === "all" || normalizeTimeline(i.timeline) === filters.timeline;
      return matchSearch && matchStatus && matchPriority && matchArea && matchCountry && matchTimeline;
    });
    
    return result.sort((a, b) => {
      const idxA = TIMELINE_ORDER.indexOf(normalizeTimeline(a.timeline) || "Other");
      const idxB = TIMELINE_ORDER.indexOf(normalizeTimeline(b.timeline) || "Other");
      const orderA = idxA === -1 ? 999 : idxA;
      const orderB = idxB === -1 ? 999 : idxB;
      return orderA - orderB;
    });
  }, [initiatives, filters]);

  const stats = useMemo(() => ({
    total: initiatives.length,
    completed: initiatives.filter((i) => i.status === "completed").length,
    atRisk: initiatives.filter((i) => i.status === "at_risk" || i.status === "blocked").length,
    inProgress: initiatives.filter((i) => i.status === "in_progress").length,
  }), [initiatives]);

  const handleExportPDF = async () => {
    try {
      setIsExporting(true);
      const response = await base44.functions.invoke('exportSummary', { filters });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `LATAM_Action_Plan_Summary_${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
    } catch (error) {
      console.error('Error exporting PDF:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportExcel = () => {
    const STATUS_MAP = { not_started: 'Not Started', in_progress: 'In Progress', completed: 'Completed', at_risk: 'At Risk', blocked: 'Blocked' };
    const PRIORITY_MAP = { high: 'High', medium: 'Medium', low: 'Low' };
    const headers = ['Title', 'Action', 'Area', 'Country', 'Responsible', 'Status', 'Priority', 'Progress (%)', 'Timeline', 'Comments'];
    const rows = filtered.map(i => [
      i.title || '',
      i.action || '',
      i.area || '',
      i.country || '',
      i.responsible || '',
      STATUS_MAP[i.status] || i.status || '',
      PRIORITY_MAP[i.priority] || i.priority || '',
      i.progress || 0,
      i.timeline || '',
      i.comments || ''
    ]);
    const csvContent = [headers, ...rows].map(row =>
      row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')
    ).join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `LATAM_Action_Plan_Summary_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    a.remove();
  };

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
          <p className="text-sm text-slate-500 mt-1">Strategic Initiatives Tracking LATAM</p>
        </div>

        {/* Global Progress */}
        <GlobalProgressBar initiatives={initiatives} />

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total" value={stats.total} icon={Target} color="bg-indigo-500" />
          <StatCard label="In Progress" value={stats.inProgress} icon={Clock} color="bg-blue-500" />
          <StatCard label="Completed" value={stats.completed} icon={CheckCircle2} color="bg-emerald-500" />
          <StatCard label="At Risk" value={stats.atRisk} icon={AlertTriangle} color="bg-amber-500" />
        </div>

        {/* Area Health */}
        <AreaHealthCards initiatives={initiatives} />

        {/* Performance Charts */}
        <PerformanceCharts initiatives={initiatives} />

        {/* Filters & Table */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-800">Summary - All Actions ({filtered.length})</h2>
            <div className="flex gap-2">
              <Button
                onClick={() => setShowCreate(true)}
                size="sm"
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                + New Action
              </Button>
              <Button
                onClick={handleExportExcel}
                disabled={filtered.length === 0}
                size="sm"
                variant="outline"
                className="border-emerald-600 text-emerald-700 hover:bg-emerald-50"
              >
                <Download className="w-4 h-4 mr-2" />
                Download Excel
              </Button>
              <Button
                onClick={handleExportPDF}
                disabled={isExporting || filtered.length === 0}
                size="sm"
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                <Download className="w-4 h-4 mr-2" />
                {isExporting ? 'Generating...' : 'Download PDF'}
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
            <div className="space-y-6">
              {(() => {
                const monthGroups = {};
                filtered.forEach((i) => {
                  const key = i.created_date
                    ? format(new Date(i.created_date), "MMMM yyyy")
                    : "Sin fecha";
                  if (!monthGroups[key]) monthGroups[key] = [];
                  monthGroups[key].push(i);
                });
                const sortedMonths = Object.keys(monthGroups).sort((a, b) => {
                  if (a === "Sin fecha") return 1;
                  if (b === "Sin fecha") return -1;
                  return new Date(b) - new Date(a);
                });
                return sortedMonths.map((month, idx) => (
                  <MonthGroup
                    key={month}
                    month={month}
                    items={monthGroups[month]}
                    defaultOpen={idx === 0}
                  />
                ));
              })()}
            </div>
          )}
        </div>
      </div>
      {showCreate && <CreateInitiativeModal onClose={() => setShowCreate(false)} />}
    </div>
  );
}