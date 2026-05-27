import React, { useMemo } from "react";

export default function GlobalProgressBar({ initiatives }) {
  const stats = useMemo(() => {
    const total = initiatives.length;
    if (!total) return null;
    const completed = initiatives.filter(i => i.status === "completed").length;
    const inProgress = initiatives.filter(i => i.status === "in_progress").length;
    const atRisk = initiatives.filter(i => i.status === "at_risk" || i.status === "blocked").length;
    const avgProgress = Math.round(initiatives.reduce((s, i) => s + (i.progress || 0), 0) / total);
    return { total, completed, inProgress, atRisk, avgProgress };
  }, [initiatives]);

  if (!stats) return null;

  const completedPct = (stats.completed / stats.total) * 100;
  const inProgressPct = (stats.inProgress / stats.total) * 100;
  const atRiskPct = (stats.atRisk / stats.total) * 100;

  return (
    <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-semibold text-slate-700">Overall Plan Progress</span>
        <span className="text-lg font-bold text-indigo-600">{stats.avgProgress}%</span>
      </div>
      <div className="h-3 bg-slate-100 rounded-full overflow-hidden flex">
        <div className="h-full bg-emerald-500 transition-all duration-700" style={{ width: `${completedPct}%` }} title={`Completed: ${stats.completed}`} />
        <div className="h-full bg-indigo-400 transition-all duration-700" style={{ width: `${inProgressPct}%` }} title={`In Progress: ${stats.inProgress}`} />
        <div className="h-full bg-amber-400 transition-all duration-700" style={{ width: `${atRiskPct}%` }} title={`At Risk: ${stats.atRisk}`} />
      </div>
      <div className="flex gap-4 mt-2 flex-wrap">
        <span className="text-[11px] text-slate-500 flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-emerald-500 inline-block" /> Completed {stats.completed}/{stats.total}</span>
        <span className="text-[11px] text-slate-500 flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-indigo-400 inline-block" /> In Progress {stats.inProgress}</span>
        {stats.atRisk > 0 && <span className="text-[11px] text-amber-600 flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-amber-400 inline-block" /> At Risk {stats.atRisk}</span>}
      </div>
    </div>
  );
}