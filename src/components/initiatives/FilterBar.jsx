import React from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const STATUS_OPTIONS = [
  { value: "all", label: "Todos los estados" },
  { value: "not_started", label: "Sin iniciar" },
  { value: "in_progress", label: "En progreso" },
  { value: "completed", label: "Completado" },
  { value: "at_risk", label: "En riesgo" },
  { value: "blocked", label: "Bloqueado" },
];

const PRIORITY_OPTIONS = [
  { value: "all", label: "Todas las prioridades" },
  { value: "high", label: "Alta" },
  { value: "medium", label: "Media" },
  { value: "low", label: "Baja" },
];

export default function FilterBar({ filters, setFilters, areas, countries, timelines }) {
  const hasFilters = filters.search || filters.status !== "all" || filters.priority !== "all" || filters.area !== "all" || filters.country !== "all" || filters.timeline !== "all";

  const resetFilters = () => {
    setFilters({ search: "", status: "all", priority: "all", area: "all", country: "all", timeline: "all" });
  };

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <Input
          placeholder="Buscar iniciativa, responsable, acción..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          className="pl-10 bg-white border-slate-200 h-11 text-sm"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <Select value={filters.status} onValueChange={(v) => setFilters({ ...filters, status: v })}>
          <SelectTrigger className="w-[150px] bg-white border-slate-200 h-9 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filters.priority} onValueChange={(v) => setFilters({ ...filters, priority: v })}>
          <SelectTrigger className="w-[150px] bg-white border-slate-200 h-9 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PRIORITY_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filters.area} onValueChange={(v) => setFilters({ ...filters, area: v })}>
          <SelectTrigger className="w-[150px] bg-white border-slate-200 h-9 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las áreas</SelectItem>
            {areas.map((a) => (
              <SelectItem key={a} value={a}>{a}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filters.country} onValueChange={(v) => setFilters({ ...filters, country: v })}>
          <SelectTrigger className="w-[150px] bg-white border-slate-200 h-9 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los países</SelectItem>
            {countries.map((c) => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filters.timeline} onValueChange={(v) => setFilters({ ...filters, timeline: v })}>
          <SelectTrigger className="w-[130px] bg-white border-slate-200 h-9 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los períodos</SelectItem>
            {timelines.map((t) => (
              <SelectItem key={t} value={t}>{t}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={resetFilters} className="text-xs text-slate-500 h-9">
            <X className="w-3 h-3 mr-1" /> Limpiar
          </Button>
        )}
      </div>
    </div>
  );
}