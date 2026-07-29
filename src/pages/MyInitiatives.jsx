import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { User, RefreshCw, Inbox, LogIn, Pencil, ArrowRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { StatusBadge, PriorityBadge } from "@/components/initiatives/StatusBadge";
import { normalizeResponsible } from "@/lib/responsibleNormalizer";
import FilterBar from "@/components/initiatives/FilterBar";
import QuickUpdateModal from "@/components/initiatives/QuickUpdateModal";

const NAME_STORAGE_KEY = "latam_my_initiatives_name";

function MyInitiativeCard({ initiative, onQuickUpdate }) {
  return (
    <Card className="border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
      <div className="p-5">
        <div className="flex items-start justify-between gap-2">
          <Link to={createPageUrl("InitiativeDetail") + "?id=" + initiative.id} className="flex-1 min-w-0">
            <h3 className="font-semibold text-slate-800 text-sm leading-snug hover:text-indigo-600 transition-colors line-clamp-2">
              {initiative.title}
            </h3>
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-2 mt-3">
          {initiative.area && (
            <span className="inline-flex items-center gap-1 text-xs font-medium bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-md">
              {initiative.area}
            </span>
          )}
          <PriorityBadge priority={initiative.priority} />
          <StatusBadge status={initiative.status} />
        </div>

        <div className="mt-4">
          <div className="flex justify-between items-center mb-1">
            <span className="text-[10px] text-slate-400 uppercase tracking-wide">Progreso</span>
            <span className="text-xs font-semibold text-slate-600">{initiative.progress || 0}%</span>
          </div>
          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500" style={{ width: `${initiative.progress || 0}%` }} />
          </div>
        </div>

        <Button
          onClick={() => onQuickUpdate(initiative)}
          size="sm"
          className="w-full mt-4 bg-indigo-600 hover:bg-indigo-700 h-8 text-xs"
        >
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Actualizar
        </Button>
      </div>
    </Card>
  );
}

function NamePrompt({ initialName, onSubmit }) {
  const [name, setName] = useState(initialName || "");

  const submit = () => {
    if (name.trim()) onSubmit(name.trim());
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <Card className="border border-slate-200 shadow-sm p-8 text-center">
        <div className="w-14 h-14 rounded-2xl bg-indigo-100 flex items-center justify-center mx-auto mb-5">
          <LogIn className="w-7 h-7 text-indigo-600" />
        </div>
        <h2 className="text-xl font-bold text-slate-800 mb-2">Tus iniciativas</h2>
        <p className="text-sm text-slate-500 mb-6">Escribe tu nombre para ver tus iniciativas asignadas</p>
        <div className="space-y-3">
          <Input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            placeholder="Ej. Melany Enriquez"
            className="bg-white text-center"
          />
          <Button onClick={submit} disabled={!name.trim()} className="w-full bg-indigo-600 hover:bg-indigo-700">
            Ver mis iniciativas <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </Card>
    </div>
  );
}

export default function MyInitiatives() {
  const [userName, setUserName] = useState(() => localStorage.getItem(NAME_STORAGE_KEY) || "");
  const [editingName, setEditingName] = useState(false);
  const [filters, setFilters] = useState({ search: "", status: [], priority: [], area: [], country: [], timeline: [] });
  const [quickUpdate, setQuickUpdate] = useState(null);

  const handleSetName = (name) => {
    localStorage.setItem(NAME_STORAGE_KEY, name);
    setUserName(name);
    setEditingName(false);
  };

  const handleChangeName = () => {
    setEditingName(true);
  };

  const { data: initiatives = [], isLoading } = useQuery({
    queryKey: ["myInitiatives", userName],
    queryFn: async () => {
      const all = await base44.entities.Initiative.list("-created_date", 500);
      const norm = (s) => (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      const name = norm(userName);
      return all.filter((i) => {
        const resp = norm(normalizeResponsible(i.responsible));
        return name && resp.includes(name);
      });
    },
    enabled: !!userName,
  });

  const areas = useMemo(() => [...new Set(initiatives.map((i) => i.area).filter(Boolean))].sort(), [initiatives]);
  const countries = useMemo(() => [...new Set(initiatives.map((i) => i.country).filter(Boolean))].sort(), [initiatives]);
  const timelines = useMemo(() => [...new Set(initiatives.map((i) => i.timeline).filter(Boolean))].sort(), [initiatives]);

  const filtered = useMemo(() => {
    return initiatives.filter((i) => {
      const search = filters.search.toLowerCase();
      const matchSearch = !search || i.title?.toLowerCase().includes(search) || i.action?.toLowerCase().includes(search) || i.responsible?.toLowerCase().includes(search);
      const matchStatus = !filters.status?.length || filters.status.includes(i.status);
      const matchPriority = !filters.priority?.length || filters.priority.includes(i.priority);
      const matchArea = !filters.area?.length || filters.area.includes(i.area);
      const matchCountry = !filters.country?.length || filters.country.includes(i.country);
      const matchTimeline = !filters.timeline?.length || filters.timeline.includes(i.timeline);
      return matchSearch && matchStatus && matchPriority && matchArea && matchCountry && matchTimeline;
    });
  }, [initiatives, filters]);

  // Show prompt when no name set or user is editing
  if (!userName || editingName) {
    return (
      <div className="min-h-screen bg-slate-50/50">
        <NamePrompt initialName={userName} onSubmit={handleSetName} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center">
              <User className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-800">Mis Iniciativas</h1>
              <p className="text-sm text-slate-500">Iniciativas asignadas a {userName}</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={handleChangeName} className="text-xs border-slate-200 text-slate-600 hover:bg-slate-50">
            <Pencil className="w-3.5 h-3.5 mr-1.5" /> Cambiar nombre
          </Button>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-800">Mis acciones ({filtered.length})</h2>
          </div>

          <FilterBar filters={filters} setFilters={setFilters} areas={areas} countries={countries} timelines={timelines} />

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-48 rounded-xl" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-xl border border-slate-100">
              <Inbox className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">
                {initiatives.length === 0
                  ? "No tienes iniciativas asignadas con ese nombre"
                  : "No se encontraron iniciativas con los filtros seleccionados"}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filtered.map((initiative) => (
                <MyInitiativeCard key={initiative.id} initiative={initiative} onQuickUpdate={setQuickUpdate} />
              ))}
            </div>
          )}
        </div>
      </div>
      <QuickUpdateModal initiative={quickUpdate} open={!!quickUpdate} onClose={() => setQuickUpdate(null)} />
    </div>
  );
}