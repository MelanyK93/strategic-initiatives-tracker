import React from "react";
import { Card } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";

const STATUS_CONFIG = {
  not_started: { label: "Sin iniciar", color: "#94a3b8" },
  in_progress: { label: "En progreso", color: "#6366f1" },
  completed: { label: "Completado", color: "#22c55e" },
  at_risk: { label: "En riesgo", color: "#f59e0b" },
  blocked: { label: "Bloqueado", color: "#ef4444" },
};

export default function StatusChart({ initiatives }) {
  const data = Object.entries(STATUS_CONFIG).map(([key, config]) => ({
    name: config.label,
    value: initiatives.filter((i) => i.status === key).length,
    color: config.color,
  })).filter((d) => d.value > 0);

  if (data.length === 0) return null;

  return (
    <Card className="border-0 shadow-sm p-5">
      <h3 className="text-sm font-semibold text-slate-700 mb-4">Estado general</h3>
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={85}
            paddingAngle={3}
            dataKey="value"
            strokeWidth={0}
          >
            {data.map((entry, index) => (
              <Cell key={index} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.08)" }}
            formatter={(value, name) => [`${value} iniciativas`, name]}
          />
          <Legend
            iconType="circle"
            iconSize={8}
            formatter={(value) => <span className="text-xs text-slate-600">{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </Card>
  );
}