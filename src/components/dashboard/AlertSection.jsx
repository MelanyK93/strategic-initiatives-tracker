import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, ShieldAlert } from "lucide-react";
import { createPageUrl } from "@/utils";
import { StatusBadge } from "@/components/initiatives/StatusBadge";

export default function AlertSection({ initiatives }) {
  const alerts = useMemo(
    () => initiatives.filter((i) => i.status === "blocked" || i.status === "at_risk"),
    [initiatives]
  );

  if (alerts.length === 0) return null;

  return (
    <div className="bg-red-50 border border-red-200 rounded-xl p-5">
      <div className="flex items-center gap-2 mb-3">
        <ShieldAlert className="w-5 h-5 text-red-600" />
        <h3 className="text-sm font-bold text-red-700">Iniciativas en Riesgo o Bloqueadas ({alerts.length})</h3>
      </div>
      <div className="space-y-2">
        {alerts.map((i) => (
          <Link
            key={i.id}
            to={createPageUrl("InitiativeDetail") + "?id=" + i.id}
            className="flex items-center justify-between gap-3 bg-white border border-red-100 rounded-lg px-3 py-2 hover:shadow-sm transition-shadow"
          >
            <div className="flex items-center gap-2 min-w-0">
              <AlertTriangle className={`w-4 h-4 flex-shrink-0 ${i.status === "blocked" ? "text-red-500" : "text-amber-500"}`} />
              <span className="text-sm font-medium text-slate-700 truncate">{i.title}</span>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              {i.area && <span className="text-xs text-slate-400 hidden sm:inline">{i.area}</span>}
              <StatusBadge status={i.status} />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}