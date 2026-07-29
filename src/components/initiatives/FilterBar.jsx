import React from "react";
import { Input } from "@/components/ui/input";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import MultiSelectFilter from "./MultiSelectFilter";

const STATUS_OPTIONS = [
  { value: "not_started", label: "Not Started" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "at_risk", label: "At Risk" },
  { value: "blocked", label: "Blocked" },
];

const PRIORITY_OPTIONS = [
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
];

const DEFAULT_TIMELINES = ["Q1", "Q2", "Q3", "Q4", "S1", "S2", "February"];

export default function FilterBar({ filters, setFilters, areas = [], countries = [], timelines = [] }) {
  const hasFilters = filters.search ||
    filters.status?.length || filters.priority?.length || filters.area?.length ||
    filters.country?.length || filters.timeline?.length;

  const resetFilters = () => {
    setFilters({ search: "", status: [], priority: [], area: [], country: [], timeline: [] });
  };

  const timelineOpts = timelines.length ? timelines : DEFAULT_TIMELINES;

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <Input
          placeholder="Buscar iniciativa, responsable, acción..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          className="pl-10 bg-white border-slate-200 h-9 text-sm"
        />
      </div>
      <div className="flex flex-wrap gap-2 items-center">
        <MultiSelectFilter label="Estado" options={STATUS_OPTIONS} selected={filters.status || []} onChange={(v) => setFilters({ ...filters, status: v })} />
        <MultiSelectFilter label="Prioridad" options={PRIORITY_OPTIONS} selected={filters.priority || []} onChange={(v) => setFilters({ ...filters, priority: v })} />
        <MultiSelectFilter label="Área" options={areas} selected={filters.area || []} onChange={(v) => setFilters({ ...filters, area: v })} />
        <MultiSelectFilter label="País" options={countries} selected={filters.country || []} onChange={(v) => setFilters({ ...filters, country: v })} />
        <MultiSelectFilter label="Timeline" options={timelineOpts} selected={filters.timeline || []} onChange={(v) => setFilters({ ...filters, timeline: v })} />
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={resetFilters} className="text-xs text-slate-500 h-9">
            <X className="w-3 h-3 mr-1" /> Limpiar
          </Button>
        )}
      </div>
    </div>
  );
}