import React, { useState } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ChevronDown, ChevronRight, AlertCircle, Check } from "lucide-react";
import { StatusBadge, PriorityBadge } from "@/components/initiatives/StatusBadge";
import { normalizeResponsible } from "@/lib/responsibleNormalizer";
import { normalizeTimeline } from "@/components/gantt/GanttChart";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const STATUS_OPTIONS = [
  { value: "not_started", label: "Not Started" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "at_risk", label: "At Risk" },
  { value: "blocked", label: "Blocked" },
];

function InitiativeRow({ initiative, showAlert }) {
  const queryClient = useQueryClient();
  const [editingProgress, setEditingProgress] = useState(false);
  const [localProgress, setLocalProgress] = useState(initiative.progress || 0);

  const updateMutation = useMutation({
    mutationFn: (data) => base44.entities.Initiative.update(initiative.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["initiatives"] });
      setEditingProgress(false);
    },
  });

  const handleStatusChange = (e) => {
    const newStatus = e.target.value;
    if (newStatus === "completed") {
      setLocalProgress(100);
      updateMutation.mutate({ status: newStatus, progress: 100 });
    } else {
      updateMutation.mutate({ status: newStatus });
    }
  };

  const handleProgressSave = () => {
    const newStatus = localProgress === 100 ? "completed" : initiative.status === "completed" ? "in_progress" : initiative.status;
    updateMutation.mutate({ progress: localProgress, status: newStatus });
  };

  return (
    <tr className={`hover:bg-slate-50 transition-colors ${showAlert ? "bg-amber-50/60" : ""}`}>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          {showAlert && (
            <span title="Not updated — 0% progress" className="flex-shrink-0">
              <AlertCircle className="w-4 h-4 text-amber-500" />
            </span>
          )}
          <Link
            to={createPageUrl("InitiativeDetail") + "?id=" + initiative.id}
            className="text-sm font-medium text-indigo-600 hover:text-indigo-700 hover:underline"
          >
            {initiative.title}
          </Link>
        </div>
      </td>
      <td className="px-4 py-3 text-sm text-slate-600">{initiative.area || "—"}</td>
      <td className="px-4 py-3 text-sm text-slate-600">{initiative.country || "—"}</td>
      <td className="px-4 py-3 text-sm text-slate-600">{normalizeResponsible(initiative.responsible) || "—"}</td>
      <td className="px-4 py-3">
        <select
          value={initiative.status || "not_started"}
          onChange={handleStatusChange}
          disabled={updateMutation.isPending}
          className="text-xs border border-slate-200 rounded-md px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-400 cursor-pointer"
        >
          {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </td>
      <td className="px-4 py-3"><PriorityBadge priority={initiative.priority} /></td>
      <td className="px-4 py-3">
        {editingProgress ? (
          <div className="flex items-center gap-1.5">
            <input
              type="number"
              min={0}
              max={100}
              value={localProgress}
              onChange={(e) => setLocalProgress(Math.min(100, Math.max(0, Number(e.target.value))))}
              className="w-14 text-xs border border-indigo-300 rounded px-1.5 py-0.5 focus:outline-none"
              autoFocus
              onKeyDown={(e) => { if (e.key === "Enter") handleProgressSave(); if (e.key === "Escape") setEditingProgress(false); }}
            />
            <span className="text-xs text-slate-400">%</span>
            <button onClick={handleProgressSave} className="text-emerald-600 hover:text-emerald-700">
              <Check className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 cursor-pointer group" onClick={() => { setLocalProgress(initiative.progress || 0); setEditingProgress(true); }}>
            <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden max-w-[80px]">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full"
                style={{ width: `${initiative.progress || 0}%` }}
              />
            </div>
            <span className={`text-xs min-w-[32px] font-semibold group-hover:text-indigo-600 ${showAlert ? "text-amber-600" : "text-slate-500"}`}>
              {initiative.progress || 0}%
            </span>
          </div>
        )}
      </td>
      <td className="px-4 py-3 text-sm text-slate-600">{normalizeTimeline(initiative.timeline) || "—"}</td>
    </tr>
  );
}

function InitiativeCard({ initiative, showAlert }) {
  return (
    <Link
      to={createPageUrl("InitiativeDetail") + "?id=" + initiative.id}
      className={`block rounded-lg border p-4 hover:shadow-md transition-shadow ${
        showAlert
          ? "bg-amber-50 border-amber-200"
          : "bg-white border-slate-200"
      }`}
    >
      <div className="flex items-start gap-2 mb-2">
        {showAlert && <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />}
        <h3 className="font-semibold text-slate-800 text-sm">{initiative.title}</h3>
      </div>
      {showAlert && (
        <p className="text-xs text-amber-700 font-medium mb-2">⚠️ Not updated — 0% progress</p>
      )}
      <div className="space-y-2 text-xs">
        <div className="flex justify-between"><span className="text-slate-500">Area:</span><span className="text-slate-700 font-medium">{initiative.area || "—"}</span></div>
        <div className="flex justify-between"><span className="text-slate-500">Responsible:</span><span className="text-slate-700 font-medium">{normalizeResponsible(initiative.responsible) || "—"}</span></div>
        <div className="flex justify-between items-center"><span className="text-slate-500">Status:</span><StatusBadge status={initiative.status} /></div>
        <div className="flex justify-between"><span className="text-slate-500">Timeline:</span><span className="text-slate-700 font-medium">{normalizeTimeline(initiative.timeline) || "—"}</span></div>
      </div>
    </Link>
  );
}

const TABLE_HEADERS = ["Title", "Area", "Country", "Responsible", "Status", "Priority", "Progress", "Timeline"];

function InitiativeTable({ items }) {
  // Sort: 0% progress first
  const sorted = [...items].sort((a, b) => {
    const aZero = !a.progress || a.progress === 0;
    const bZero = !b.progress || b.progress === 0;
    if (aZero && !bZero) return -1;
    if (!aZero && bZero) return 1;
    return 0;
  });

  return (
    <>
      <div className="hidden lg:block bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                {TABLE_HEADERS.map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sorted.map((initiative) => {
                const showAlert = !initiative.progress || initiative.progress === 0;
                return <InitiativeRow key={initiative.id} initiative={initiative} showAlert={showAlert} />;
              })}
            </tbody>
          </table>
        </div>
      </div>
      <div className="lg:hidden space-y-3">
        {sorted.map((initiative) => {
          const showAlert = !initiative.progress || initiative.progress === 0;
          return <InitiativeCard key={initiative.id} initiative={initiative} showAlert={showAlert} />;
        })}
      </div>
    </>
  );
}

export default function MonthGroup({ month, items, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);

  const active = items.filter((i) => i.status !== "completed");
  const completed = items.filter((i) => i.status === "completed");
  const zeroCount = items.filter((i) => !i.progress || i.progress === 0).length;

  return (
    <div className="space-y-3">
      {/* Month header — clickable to collapse */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center gap-3 group text-left"
      >
        <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-slate-100 group-hover:bg-indigo-100 transition-colors flex-shrink-0">
          {open
            ? <ChevronDown className="w-4 h-4 text-slate-500 group-hover:text-indigo-600" />
            : <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-indigo-600" />
          }
        </span>
        <h3 className="text-base font-bold text-slate-700 group-hover:text-indigo-700 transition-colors">{month}</h3>
        <div className="flex-1 h-px bg-slate-200" />
        {zeroCount > 0 && (
          <span className="flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-200">
            <AlertCircle className="w-3 h-3" />
            {zeroCount} not updated
          </span>
        )}
        <span className="text-xs text-slate-400">{items.length} action{items.length !== 1 ? "s" : ""}</span>
      </button>

      {open && (
        <div className="space-y-4 pl-2 border-l-2 border-slate-100 ml-3">
          {active.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 inline-block" />
                Active ({active.length})
                {active.filter(i => !i.progress || i.progress === 0).length > 0 && (
                  <span className="ml-1 text-amber-600">— {active.filter(i => !i.progress || i.progress === 0).length} not updated shown first</span>
                )}
              </p>
              <InitiativeTable items={active} />
            </div>
          )}
          {completed.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
                Completed ({completed.length})
              </p>
              <div className="opacity-80">
                <InitiativeTable items={completed} />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}