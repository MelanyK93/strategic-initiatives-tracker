import React, { useMemo } from "react";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
} from "recharts";
import { Card } from "@/components/ui/card";

const STATUS_CONFIG = {
  completed:   { label: "Completed",   color: "#10b981" },
  in_progress: { label: "In Progress", color: "#6366f1" },
  not_started: { label: "Not Started", color: "#94a3b8" },
  at_risk:     { label: "At Risk",     color: "#f59e0b" },
  blocked:     { label: "Blocked",     color: "#ef4444" },
};

const AREA_COLORS = [
  "#6366f1","#10b981","#f59e0b","#3b82f6","#ec4899",
  "#14b8a6","#a855f7","#f97316","#84cc16","#06b6d4",
];

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-lg px-3 py-2 text-xs">
      <p className="font-semibold text-slate-700">{payload[0].name}</p>
      <p className="text-slate-500">{payload[0].value} initiative{payload[0].value !== 1 ? "s" : ""}</p>
    </div>
  );
};

const BarTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-lg px-3 py-2 text-xs space-y-0.5">
      <p className="font-semibold text-slate-700 mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} style={{ color: p.fill }}>
          {STATUS_CONFIG[p.dataKey]?.label || p.dataKey}: {p.value}
        </p>
      ))}
    </div>
  );
};

export default function PerformanceCharts({ initiatives }) {
  const statusData = useMemo(() => {
    const counts = {};
    initiatives.forEach((i) => {
      const s = i.status || "not_started";
      counts[s] = (counts[s] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([key, value]) => ({
        name: STATUS_CONFIG[key]?.label || key,
        value,
        color: STATUS_CONFIG[key]?.color || "#94a3b8",
      }))
      .sort((a, b) => b.value - a.value);
  }, [initiatives]);

  const areaData = useMemo(() => {
    const areaMap = {};
    initiatives.forEach((i) => {
      const area = i.area || "Other";
      if (!areaMap[area]) areaMap[area] = { area, completed: 0, in_progress: 0, not_started: 0, at_risk: 0, blocked: 0 };
      const s = i.status || "not_started";
      areaMap[area][s] = (areaMap[area][s] || 0) + 1;
    });
    return Object.values(areaMap).sort((a, b) => {
      const totalA = Object.values(a).filter(v => typeof v === "number").reduce((s, v) => s + v, 0);
      const totalB = Object.values(b).filter(v => typeof v === "number").reduce((s, v) => s + v, 0);
      return totalB - totalA;
    });
  }, [initiatives]);

  const avgProgress = useMemo(() => {
    if (!initiatives.length) return 0;
    return Math.round(initiatives.reduce((sum, i) => sum + (i.progress || 0), 0) / initiatives.length);
  }, [initiatives]);

  if (!initiatives.length) return null;

  const statuses = ["completed", "in_progress", "in_progress", "at_risk", "blocked", "not_started"].filter(
    (s, idx, arr) => arr.indexOf(s) === idx
  );

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-slate-800">Performance Overview</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Pie – Status distribution */}
        <Card className="border-0 shadow-sm p-5">
          <p className="text-sm font-semibold text-slate-700 mb-1">Status Distribution</p>
          <p className="text-xs text-slate-400 mb-4">All {initiatives.length} initiatives</p>
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {statusData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            {/* Legend */}
            <div className="flex flex-col gap-2 min-w-[140px]">
              {statusData.map((d) => (
                <div key={d.name} className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: d.color }} />
                  <span className="text-xs text-slate-600 flex-1">{d.name}</span>
                  <span className="text-xs font-semibold text-slate-800">{d.value}</span>
                </div>
              ))}
              <div className="mt-2 pt-2 border-t border-slate-100">
                <p className="text-xs text-slate-500">Avg. Progress</p>
                <p className="text-lg font-bold text-indigo-600">{avgProgress}%</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Bar – Initiatives by area & status */}
        <Card className="border-0 shadow-sm p-5">
          <p className="text-sm font-semibold text-slate-700 mb-1">Initiatives by Area</p>
          <p className="text-xs text-slate-400 mb-4">Broken down by status</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={areaData} layout="vertical" margin={{ left: 4, right: 16, top: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
              <XAxis type="number" tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
              <YAxis
                type="category"
                dataKey="area"
                tick={{ fontSize: 10, fill: "#475569" }}
                tickLine={false}
                axisLine={false}
                width={72}
              />
              <Tooltip content={<BarTooltip />} />
              {["completed", "in_progress", "at_risk", "blocked", "not_started"].map((s) => (
                <Bar key={s} dataKey={s} stackId="a" fill={STATUS_CONFIG[s]?.color} radius={s === "not_started" ? [0, 3, 3, 0] : [0, 0, 0, 0]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
          {/* Mini legend */}
          <div className="flex flex-wrap gap-x-3 gap-y-1 mt-3">
            {["completed", "in_progress", "at_risk", "blocked", "not_started"].map((s) => (
              <div key={s} className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-sm" style={{ backgroundColor: STATUS_CONFIG[s]?.color }} />
                <span className="text-[10px] text-slate-500">{STATUS_CONFIG[s]?.label}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}