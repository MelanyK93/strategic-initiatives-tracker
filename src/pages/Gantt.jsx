import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart3 } from "lucide-react";
import GanttChart from "@/components/gantt/GanttChart";

export default function Gantt() {
  const [filterArea, setFilterArea] = useState("all");
  const [filterCountry, setFilterCountry] = useState("all");

  const { data: initiatives = [], isLoading } = useQuery({
    queryKey: ["initiatives"],
    queryFn: () => base44.entities.Initiative.list("-created_date", 200),
  });

  const areas = useMemo(() => [...new Set(initiatives.map((i) => i.area).filter(Boolean))].sort(), [initiatives]);
  const countries = useMemo(() => [...new Set(initiatives.map((i) => i.country).filter(Boolean))].sort(), [initiatives]);

  const filtered = useMemo(() => {
    return initiatives.filter((i) => {
      const matchArea = filterArea === "all" || i.area === filterArea;
      const matchCountry = filterCountry === "all" || i.country === filterCountry;
      return matchArea && matchCountry;
    });
  }, [initiatives, filterArea, filterCountry]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50/50 p-6">
        <div className="max-w-7xl mx-auto space-y-4">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-violet-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Diagrama de Gantt</h1>
            <p className="text-sm text-slate-500">Timeline visual de iniciativas por período</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3">
          <Select value={filterArea} onValueChange={setFilterArea}>
            <SelectTrigger className="w-[180px] bg-white border-slate-200">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las áreas</SelectItem>
              {areas.map((a) => (
                <SelectItem key={a} value={a}>{a}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filterCountry} onValueChange={setFilterCountry}>
            <SelectTrigger className="w-[180px] bg-white border-slate-200">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los países</SelectItem>
              {countries.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Gantt Chart */}
        <GanttChart initiatives={filtered} />
      </div>
    </div>
  );
}