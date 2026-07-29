import React, { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from "recharts";

export default function AreaProgressChart({ initiatives }) {
  const data = useMemo(() => {
    const map = {};
    initiatives.forEach((i) => {
      const area = i.area || "Sin área";
      if (!map[area]) map[area] = { area, sum: 0, count: 0 };
      map[area].sum += i.progress || 0;
      map[area].count += 1;
    });
    return Object.values(map)
      .map((d) => ({ name: d.area, pct: Math.round(d.sum / d.count) }))
      .sort((a, b) => b.pct - a.pct);
  }, [initiatives]);

  return (
    <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-slate-700 mb-4">Avance Promedio por Área</h3>
      {data.length === 0 ? (
        <p className="text-sm text-slate-400 py-12 text-center">Sin datos</p>
      ) : (
        <ResponsiveContainer width="100%" height={Math.max(240, data.length * 44)}>
          <BarChart data={data} layout="vertical" margin={{ left: 8, right: 24, top: 0, bottom: 0 }}>
            <CartesianGrid horizontal={false} stroke="#f1f5f9" />
            <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: "#94a3b8" }} />
            <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 11, fill: "#475569" }} />
            <Tooltip formatter={(v) => [`${v}%`, "Avance"]} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
            <Bar dataKey="pct" radius={[0, 6, 6, 0]} barSize={22}>
              {data.map((d, i) => (
                <Cell key={i} fill={d.pct >= 75 ? "#10b981" : d.pct >= 40 ? "#6366f1" : "#f59e0b"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}