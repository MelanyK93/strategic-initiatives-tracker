import React, { useMemo } from "react";
import { AlertTriangle, CheckCircle2, Clock, XCircle } from "lucide-react";

function getHealth(stats) {
  const { total, atRisk, blocked, completed, inProgress } = stats;
  if (total === 0) return { label: "No data", color: "bg-slate-100 border-slate-200 text-slate-400", dot: "bg-slate-300" };
  const riskRatio = (atRisk + blocked) / total;
  const completionRatio = completed / total;
  if (blocked > 0 || riskRatio >= 0.3) return { label: "At Risk", color: "bg-red-50 border-red-200", dot: "bg-red-500", textColor: "text-red-700" };
  if (riskRatio > 0) return { label: "Watch", color: "bg-amber-50 border-amber-200", dot: "bg-amber-500", textColor: "text-amber-700" };
  if (completionRatio >= 0.8) return { label: "On Track", color: "bg-emerald-50 border-emerald-200", dot: "bg-emerald-500", textColor: "text-emerald-700" };
  return { label: "In Progress", color: "bg-blue-50 border-blue-200", dot: "bg-blue-500", textColor: "text-blue-700" };
}

export default function AreaHealthCards({ initiatives }) {
  const areaStats = useMemo(() => {
    const map = {};
    initiatives.forEach((i) => {
      const area = i.area || "Other";
      if (!map[area]) map[area] = { total: 0, completed: 0, inProgress: 0, atRisk: 0, blocked: 0, notStarted: 0 };
      map[area].total++;
      if (i.status === "completed") map[area].completed++;
      else if (i.status === "in_progress") map[area].inProgress++;
      else if (i.status === "at_risk") map[area].atRisk++;
      else if (i.status === "blocked") map[area].blocked++;
      else map[area].notStarted++;
    });
    return Object.entries(map)
      .sort((a, b) => b[1].total - a[1].total)
      .map(([area, stats]) => ({ area, ...stats, health: getHealth(stats) }));
  }, [initiatives]);

  if (!areaStats.length) return null;

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold text-slate-800">Area Health</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
        {areaStats.map(({ area, total, completed, inProgress, atRisk, blocked, notStarted, health }) => {
          const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
          return (
            <div key={area} className={`rounded-xl border p-3 ${health.color}`}>
              <div className="flex items-center justify-between mb-2">
                <span className={`w-2 h-2 rounded-full flex-shrink-0 ${health.dot}`} />
                <span className={`text-[10px] font-semibold uppercase tracking-wide ${health.textColor}`}>{health.label}</span>
              </div>
              <p className="text-xs font-bold text-slate-800 leading-tight mb-2 line-clamp-2">{area}</p>
              <div className="h-1 bg-white/60 rounded-full overflow-hidden mb-2">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${progress}%` }} />
              </div>
              <div className="grid grid-cols-2 gap-x-1 gap-y-0.5 text-[10px] text-slate-600">
                <span>✅ {completed}</span>
                <span>🔵 {inProgress}</span>
                {atRisk > 0 && <span>🟠 {atRisk}</span>}
                {blocked > 0 && <span>🔴 {blocked}</span>}
                {notStarted > 0 && <span>⚪ {notStarted}</span>}
                <span className="text-slate-400">/{total} total</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}