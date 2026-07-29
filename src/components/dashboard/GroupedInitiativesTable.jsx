import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, ChevronRight, RefreshCw } from "lucide-react";
import { createPageUrl } from "@/utils";
import { StatusBadge, PriorityBadge } from "@/components/initiatives/StatusBadge";
import { normalizeResponsible } from "@/lib/responsibleNormalizer";
import { normalizeTimeline } from "@/components/gantt/GanttChart";
import { Button } from "@/components/ui/button";
import QuickUpdateModal from "@/components/initiatives/QuickUpdateModal";
import { CreatedDate, VerMinutaButton } from "@/components/initiatives/InitiativeMeta";

const HEADERS = ["Título", "Área", "Responsable", "Estado", "Prioridad", "Progreso", "Timeline", ""];

function Row({ initiative, onQuickUpdate }) {
  return (
    <tr className="hover:bg-slate-50 transition-colors">
      <td className="px-4 py-3">
        <Link to={createPageUrl("InitiativeDetail") + "?id=" + initiative.id} className="text-sm font-medium text-indigo-600 hover:underline">
          {initiative.title}
        </Link>
        <div className="mt-1 flex items-center gap-3 flex-wrap">
          <CreatedDate date={initiative.created_date} />
          <VerMinutaButton sourceMeeting={initiative.source_meeting} />
        </div>
      </td>
      <td className="px-4 py-3 text-xs text-slate-600">{initiative.area || "—"}</td>
      <td className="px-4 py-3 text-xs text-slate-600">{normalizeResponsible(initiative.responsible) || "—"}</td>
      <td className="px-4 py-3"><StatusBadge status={initiative.status} /></td>
      <td className="px-4 py-3"><PriorityBadge priority={initiative.priority} /></td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden max-w-[80px]">
            <div className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full" style={{ width: `${initiative.progress || 0}%` }} />
          </div>
          <span className="text-xs font-semibold text-slate-500 min-w-[32px]">{initiative.progress || 0}%</span>
        </div>
      </td>
      <td className="px-4 py-3 text-xs text-slate-600">{normalizeTimeline(initiative.timeline) || "—"}</td>
      <td className="px-4 py-3">
        <Button size="sm" variant="outline" onClick={() => onQuickUpdate(initiative)} className="h-7 text-xs border-indigo-200 text-indigo-600 hover:bg-indigo-50">
          <RefreshCw className="w-3 h-3 mr-1" /> Actualizar
        </Button>
      </td>
    </tr>
  );
}

export default function GroupedInitiativesTable({ items, groupBy = "none" }) {
  const [openGroups, setOpenGroups] = useState({});
  const [quickUpdate, setQuickUpdate] = useState(null);

  const toggleGroup = (key) => setOpenGroups((s) => ({ ...s, [key]: !s[key] }));

  const groups = (() => {
    const map = {};
    const getKey = (i) => {
      switch (groupBy) {
        case "area": return i.area || "Sin área";
        case "responsible": return normalizeResponsible(i.responsible) || "Sin responsable";
        case "status": return i.status || "not_started";
        case "timeline": return normalizeTimeline(i.timeline) || "Sin timeline";
        default: return "all";
      }
    };
    items.forEach((i) => {
      const k = getKey(i);
      if (!map[k]) map[k] = [];
      map[k].push(i);
    });
    return Object.entries(map).sort((a, b) => a[0].localeCompare(b[0]));
  })();

  const renderTable = (rows) => (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-slate-50 border-b border-slate-200">
          <tr>
            {HEADERS.map((h, idx) => (
              <th key={idx} className="px-4 py-2.5 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((i) => <Row key={i.id} initiative={i} onQuickUpdate={setQuickUpdate} />)}
        </tbody>
      </table>
    </div>
  );

  if (items.length === 0) {
    return <p className="text-sm text-slate-400 text-center py-12">No hay iniciativas con los filtros seleccionados</p>;
  }

  return (
    <>
      {groupBy === "none" ? (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">{renderTable(items)}</div>
      ) : (
        <div className="space-y-2">
          {groups.map(([key, rows]) => {
            const open = openGroups[key] !== false;
            return (
              <div key={key} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <button onClick={() => toggleGroup(key)} className="w-full flex items-center gap-2 px-4 py-2.5 bg-slate-50 hover:bg-slate-100 transition-colors">
                  {open ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
                  <span className="text-sm font-semibold text-slate-700">{key}</span>
                  <span className="text-xs text-slate-400">({rows.length})</span>
                </button>
                {open && renderTable(rows)}
              </div>
            );
          })}
        </div>
      )}
      <QuickUpdateModal initiative={quickUpdate} open={!!quickUpdate} onClose={() => setQuickUpdate(null)} />
    </>
  );
}