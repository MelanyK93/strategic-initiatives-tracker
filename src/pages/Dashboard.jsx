import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Target, CheckCircle2, AlertTriangle, Clock, Download } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

import StatCard from "@/components/dashboard/StatCard";
import { normalizeResponsible } from "@/lib/responsibleNormalizer";
import { normalizeTimeline } from "@/components/gantt/GanttChart";
import FilterBar from "@/components/initiatives/FilterBar";
import { StatusBadge, PriorityBadge } from "@/components/initiatives/StatusBadge";

export default function Dashboard() {
  const [isExporting, setIsExporting] = useState(false);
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
          <p className="text-sm text-slate-500 mt-1">LT Meeting Salvador — Strategic Initiatives Tracking</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total" value={stats.total} icon={Target} color="bg-indigo-500" />
          <StatCard label="In Progress" value={stats.inProgress} icon={Clock} color="bg-blue-500" />
          <StatCard label="Completed" value={stats.completed} icon={CheckCircle2} color="bg-emerald-500" />
          <StatCard label="At Risk" value={stats.atRisk} icon={AlertTriangle} color="bg-amber-500" />
        </div>

        {/* Filters & Table */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-800">Summary - All Actions ({filtered.length})</h2>
            <div className="flex gap-2">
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
              <p className="text-slate-500 text-sm">No initiatives found with the selected filters</p>
            </div>
          ) : (
            <>
              {/* Active Initiatives */}
              {(() => {
                const active = filtered.filter(i => i.status !== "completed");
                const completed = filtered.filter(i => i.status === "completed");
                return (
                  <>
                    {/* Active Section */}
                    {active.length > 0 && (
                      <div className="space-y-3">
                        <h3 className="text-sm font-semibold text-slate-600 flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-indigo-500 inline-block"></span>
                          Active ({active.length})
                        </h3>
                        {/* Desktop Table - Active */}
                        <div className="hidden lg:block bg-white rounded-xl border border-slate-200 overflow-hidden">
                          <div className="overflow-x-auto">
                            <table className="w-full">
                              <thead className="bg-slate-50 border-b border-slate-200">
                                <tr>
                                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Title</th>
                                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Area</th>
                                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Country</th>
                                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Responsible</th>
                                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Status</th>
                                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Priority</th>
                                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Progress</th>
                                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Timeline</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {active.map((initiative) => (
                                  <tr key={initiative.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-4 py-3">
                                      <Link to={createPageUrl("InitiativeDetail") + "?id=" + initiative.id} className="text-sm font-medium text-indigo-600 hover:text-indigo-700 hover:underline">{initiative.title}</Link>
                                    </td>
                                    <td className="px-4 py-3 text-sm text-slate-600">{initiative.area || "—"}</td>
                                    <td className="px-4 py-3 text-sm text-slate-600">{initiative.country || "—"}</td>
                                    <td className="px-4 py-3 text-sm text-slate-600">{normalizeResponsible(initiative.responsible) || "—"}</td>
                                    <td className="px-4 py-3"><StatusBadge status={initiative.status} /></td>
                                    <td className="px-4 py-3"><PriorityBadge priority={initiative.priority} /></td>
                                    <td className="px-4 py-3">
                                      <div className="flex items-center gap-2">
                                        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden max-w-[80px]">
                                          <div className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full" style={{ width: `${initiative.progress || 0}%` }} />
                                        </div>
                                        <span className="text-xs text-slate-500 min-w-[32px]">{initiative.progress || 0}%</span>
                                      </div>
                                    </td>
                                    <td className="px-4 py-3 text-sm text-slate-600">{normalizeTimeline(initiative.timeline) || "—"}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                        {/* Mobile Cards - Active */}
                        <div className="lg:hidden space-y-3">
                          {active.map((initiative) => (
                            <Link key={initiative.id} to={createPageUrl("InitiativeDetail") + "?id=" + initiative.id} className="block bg-white rounded-lg border border-slate-200 p-4 hover:shadow-md transition-shadow">
                              <h3 className="font-semibold text-slate-800 text-sm mb-2">{initiative.title}</h3>
                              <div className="space-y-2 text-xs">
                                <div className="flex justify-between"><span className="text-slate-500">Area:</span><span className="text-slate-700 font-medium">{initiative.area || "—"}</span></div>
                                <div className="flex justify-between"><span className="text-slate-500">Country:</span><span className="text-slate-700 font-medium">{initiative.country || "—"}</span></div>
                                <div className="flex justify-between"><span className="text-slate-500">Responsible:</span><span className="text-slate-700 font-medium">{normalizeResponsible(initiative.responsible) || "—"}</span></div>
                                <div className="flex justify-between items-center"><span className="text-slate-500">Status:</span><StatusBadge status={initiative.status} /></div>
                                <div className="flex justify-between items-center"><span className="text-slate-500">Priority:</span><PriorityBadge priority={initiative.priority} /></div>
                                <div className="flex justify-between items-center">
                                  <span className="text-slate-500">Progress:</span>
                                  <div className="flex items-center gap-2">
                                    <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden max-w-[60px]"><div className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full" style={{ width: `${initiative.progress || 0}%` }} /></div>
                                    <span className="text-slate-600 font-medium">{initiative.progress || 0}%</span>
                                  </div>
                                </div>
                                <div className="flex justify-between"><span className="text-slate-500">Timeline:</span><span className="text-slate-700 font-medium">{normalizeTimeline(initiative.timeline) || "—"}</span></div>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Completed Section */}
                    {completed.length > 0 && (
                      <div className="space-y-3">
                        <h3 className="text-sm font-semibold text-slate-600 flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
                          Completed ({completed.length})
                        </h3>
                        {/* Desktop Table - Completed */}
                        <div className="hidden lg:block bg-white rounded-xl border border-slate-200 overflow-hidden opacity-80">
                          <div className="overflow-x-auto">
                            <table className="w-full">
                              <thead className="bg-slate-50 border-b border-slate-200">
                                <tr>
                                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Title</th>
                                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Area</th>
                                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Country</th>
                                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Responsible</th>
                                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Status</th>
                                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Priority</th>
                                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Progress</th>
                                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Timeline</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {completed.map((initiative) => (
                                  <tr key={initiative.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-4 py-3">
                                      <Link to={createPageUrl("InitiativeDetail") + "?id=" + initiative.id} className="text-sm font-medium text-indigo-600 hover:text-indigo-700 hover:underline">{initiative.title}</Link>
                                    </td>
                                    <td className="px-4 py-3 text-sm text-slate-600">{initiative.area || "—"}</td>
                                    <td className="px-4 py-3 text-sm text-slate-600">{initiative.country || "—"}</td>
                                    <td className="px-4 py-3 text-sm text-slate-600">{normalizeResponsible(initiative.responsible) || "—"}</td>
                                    <td className="px-4 py-3"><StatusBadge status={initiative.status} /></td>
                                    <td className="px-4 py-3"><PriorityBadge priority={initiative.priority} /></td>
                                    <td className="px-4 py-3">
                                      <div className="flex items-center gap-2">
                                        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden max-w-[80px]"><div className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full" style={{ width: `${initiative.progress || 0}%` }} /></div>
                                        <span className="text-xs text-slate-500 min-w-[32px]">{initiative.progress || 0}%</span>
                                      </div>
                                    </td>
                                    <td className="px-4 py-3 text-sm text-slate-600">{normalizeTimeline(initiative.timeline) || "—"}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                        {/* Mobile Cards - Completed */}
                        <div className="lg:hidden space-y-3">
                          {completed.map((initiative) => (
                            <Link key={initiative.id} to={createPageUrl("InitiativeDetail") + "?id=" + initiative.id} className="block bg-white rounded-lg border border-slate-200 p-4 hover:shadow-md transition-shadow opacity-80">
                              <h3 className="font-semibold text-slate-800 text-sm mb-2">{initiative.title}</h3>
                              <div className="space-y-2 text-xs">
                                <div className="flex justify-between"><span className="text-slate-500">Area:</span><span className="text-slate-700 font-medium">{initiative.area || "—"}</span></div>
                                <div className="flex justify-between"><span className="text-slate-500">Country:</span><span className="text-slate-700 font-medium">{initiative.country || "—"}</span></div>
                                <div className="flex justify-between"><span className="text-slate-500">Responsible:</span><span className="text-slate-700 font-medium">{normalizeResponsible(initiative.responsible) || "—"}</span></div>
                                <div className="flex justify-between items-center"><span className="text-slate-500">Status:</span><StatusBadge status={initiative.status} /></div>
                                <div className="flex justify-between items-center"><span className="text-slate-500">Priority:</span><PriorityBadge priority={initiative.priority} /></div>
                                <div className="flex justify-between items-center">
                                  <span className="text-slate-500">Progress:</span>
                                  <div className="flex items-center gap-2">
                                    <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden max-w-[60px]"><div className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full" style={{ width: `${initiative.progress || 0}%` }} /></div>
                                    <span className="text-slate-600 font-medium">{initiative.progress || 0}%</span>
                                  </div>
                                </div>
                                <div className="flex justify-between"><span className="text-slate-500">Timeline:</span><span className="text-slate-700 font-medium">{normalizeTimeline(initiative.timeline) || "—"}</span></div>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                );
              })()}
            </>
          )}
        </div>
      </div>
    </div>
  );
}