import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { User, RefreshCw, Inbox, LogIn, Pencil, ArrowRight, ChevronDown, ChevronRight, CheckCircle2, Share2, Check } from "lucide-react";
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
import QuickDeleteButton from "@/components/initiatives/QuickDeleteButton";
import { CreatedDate, VerMinutaButton } from "@/components/initiatives/InitiativeMeta";

const NAME_STORAGE_KEY = "latam_my_initiatives_name";

function daysSince(dateStr) {
  if (!dateStr) return null;
  const diff = Date.now() - new Date(dateStr).getTime();
  return Math.max(0, Math.floor(diff / 86400000));
}

function LastUpdateBadge({ initiative }) {
  const days = daysSince(initiative.updated_date);
  if (days === null) return null;
  const overdue = days > 7;
  return (
    <span className={`inline-flex items-center text-[11px] px-2 py-0.5 rounded-md ${overdue ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-500"}`}>
      Last updated: {days} {days === 1 ? "day" : "days"} ago
    </span>
  );
}

function MyInitiativeCard({ initiative, onQuickUpdate, onDelete, isCompleted = false }) {
  return (
    <Card className={`border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden ${isCompleted ? "opacity-60 hover:opacity-90" : ""}`}>
      <div className="p-5">
        <div className="flex items-start justify-between gap-2">
          <Link to={createPageUrl("InitiativeDetail") + "?id=" + initiative.id} className="flex-1 min-w-0">
            <h3 className="font-semibold text-slate-800 text-sm leading-snug hover:text-indigo-600 transition-colors line-clamp-2">
              {initiative.title}
            </h3>
          </Link>
          <QuickDeleteButton onDelete={() => onDelete(initiative.id)} className="flex-shrink-0 -mt-1 -mr-1" />
        </div>

        <div className="mt-2 flex items-center gap-3 flex-wrap">
          <CreatedDate date={initiative.created_date} />
          <VerMinutaButton sourceMeeting={initiative.source_meeting} />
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
            <span className="text-[10px] text-slate-400 uppercase tracking-wide">Progress</span>
            <span className="text-xs font-semibold text-slate-600">{initiative.progress || 0}%</span>
          </div>
          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500" style={{ width: `${initiative.progress || 0}%` }} />
          </div>
        </div>

        {!isCompleted && (
          <div className="mt-2">
            <LastUpdateBadge initiative={initiative} />
          </div>
        )}

        <Button
          onClick={() => onQuickUpdate(initiative)}
          size="sm"
          className="w-full mt-4 bg-indigo-600 hover:bg-indigo-700 h-8 text-xs"
        >
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Update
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
        <h2 className="text-xl font-bold text-slate-800 mb-2">Your initiatives</h2>
        <p className="text-sm text-slate-500 mb-6">Enter your name to view your assigned initiatives</p>
        <div className="space-y-3">
          <Input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            placeholder="e.g. Melany Enriquez"
            className="bg-white text-center"
          />
          <Button onClick={submit} disabled={!name.trim()} className="w-full bg-indigo-600 hover:bg-indigo-700">
            View my initiatives <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </Card>
    </div>
  );
}

export default function MyInitiatives() {
  const queryClient = useQueryClient();
  const [userName, setUserName] = useState(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("name");
    if (fromUrl && fromUrl.trim()) {
      localStorage.setItem(NAME_STORAGE_KEY, fromUrl.trim());
      return fromUrl.trim();
    }
    return localStorage.getItem(NAME_STORAGE_KEY) || "";
  });
  const [editingName, setEditingName] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [filters, setFilters] = useState({ search: "", status: [], priority: [], area: [], country: [], timeline: [] });
  const [quickUpdate, setQuickUpdate] = useState(null);
  const [showCompleted, setShowCompleted] = useState(false);

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Initiative.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myInitiatives"] });
      queryClient.invalidateQueries({ queryKey: ["initiatives"] });
    },
  });

  const handleSetName = (name) => {
    localStorage.setItem(NAME_STORAGE_KEY, name);
    setUserName(name);
    setEditingName(false);
    window.history.replaceState(null, "", `/MyInitiatives?name=${encodeURIComponent(name)}`);
  };

  const handleChangeName = () => {
    setEditingName(true);
  };

  const copyShareLink = async () => {
    const link = `${window.location.origin}/MyInitiatives?name=${encodeURIComponent(userName)}`;
    await navigator.clipboard.writeText(link);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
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

  const { active, completed } = useMemo(() => {
    const matchesFilters = (i) => {
      const search = filters.search.toLowerCase();
      const matchSearch = !search || i.title?.toLowerCase().includes(search) || i.action?.toLowerCase().includes(search) || i.responsible?.toLowerCase().includes(search);
      const matchStatus = !filters.status?.length || filters.status.includes(i.status);
      const matchPriority = !filters.priority?.length || filters.priority.includes(i.priority);
      const matchArea = !filters.area?.length || filters.area.includes(i.area);
      const matchCountry = !filters.country?.length || filters.country.includes(i.country);
      const matchTimeline = !filters.timeline?.length || filters.timeline.includes(i.timeline);
      return matchSearch && matchStatus && matchPriority && matchArea && matchCountry && matchTimeline;
    };
    const filtered = initiatives.filter(matchesFilters);
    const sortByUpdatedAsc = (a, b) => new Date(a.updated_date || 0).getTime() - new Date(b.updated_date || 0).getTime();
    const active = filtered.filter((i) => i.status !== "completed").sort(sortByUpdatedAsc);
    const completed = filtered.filter((i) => i.status === "completed").sort(sortByUpdatedAsc);
    return { active, completed };
  }, [initiatives, filters]);

  // Show prompt when no name set or user is editing
  if (!userName || editingName) {
    return (
      <div className="min-h-screen bg-slate-50/50">
        <NamePrompt initialName={userName} onSubmit={handleSetName} />
      </div>
    );
  }

  const noResults = active.length === 0 && completed.length === 0;

  return (
    <div className="min-h-screen bg-slate-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center">
              <User className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-800">My Initiatives</h1>
              <p className="text-sm text-slate-500">Initiatives assigned to {userName}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={copyShareLink} className="text-xs border-slate-200 text-slate-600 hover:bg-slate-50">
              {linkCopied ? <Check className="w-3.5 h-3.5 mr-1.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5 mr-1.5" />}
              {linkCopied ? "Link copied" : "Copy my link"}
            </Button>
            <Button variant="outline" size="sm" onClick={handleChangeName} className="text-xs border-slate-200 text-slate-600 hover:bg-slate-50">
              <Pencil className="w-3.5 h-3.5 mr-1.5" /> Change name
            </Button>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-800">My actions ({active.length + completed.length})</h2>
          </div>

          <FilterBar filters={filters} setFilters={setFilters} areas={areas} countries={countries} timelines={timelines} />

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-48 rounded-xl" />)}
            </div>
          ) : noResults ? (
            <div className="text-center py-16 bg-white rounded-xl border border-slate-100">
              <Inbox className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">
                {initiatives.length === 0
                  ? "You have no initiatives assigned with that name"
                  : "No initiatives found with the selected filters"}
              </p>
            </div>
          ) : (
            <>
              {active.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {active.map((initiative) => (
                    <MyInitiativeCard key={initiative.id} initiative={initiative} onQuickUpdate={setQuickUpdate} onDelete={(id) => deleteMutation.mutateAsync(id)} />
                  ))}
                </div>
              )}

              {completed.length > 0 && (
                <>
                  <div className="flex items-center gap-3 pt-4">
                    <div className="flex-1 h-px bg-slate-200" />
                    <button
                      onClick={() => setShowCompleted((s) => !s)}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 transition-colors text-slate-500"
                    >
                      {showCompleted ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <span className="text-sm font-medium">Completed ({completed.length})</span>
                    </button>
                    <div className="flex-1 h-px bg-slate-200" />
                  </div>

                  {showCompleted && (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 bg-slate-50/50 rounded-xl p-3">
                      {completed.map((initiative) => (
                        <MyInitiativeCard key={initiative.id} initiative={initiative} onQuickUpdate={setQuickUpdate} onDelete={(id) => deleteMutation.mutateAsync(id)} isCompleted />
                      ))}
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>
      <QuickUpdateModal initiative={quickUpdate} open={!!quickUpdate} onClose={() => setQuickUpdate(null)} />
    </div>
  );
}