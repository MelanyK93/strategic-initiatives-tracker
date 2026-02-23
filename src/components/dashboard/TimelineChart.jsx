import React from "react";
import { Card } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

const TIMELINE_ORDER = ["February", "Feb 28th", "Feb.", "Q1", "IQ", "IIQ", "Q2", "S1", "S2"];
const TIMELINE_LABELS = {
  "February": "Feb",
  "Feb 28th": "Feb 28",
  "Feb.": "Feb",
  "Q1": "Q1",
  "IQ": "Q1",
  "IIQ": "Q2",
  "Q2": "Q2",
  "S1": "S1",
  "S2": "S2",
};

const COLORS = ["#818cf8", "#6366f1", "#4f46e5", "#4338ca", "#3730a3"];

export default function TimelineChart({ initiatives }) {
  const grouped = {};
  initiatives.forEach((i) => {
    const label = TIMELINE_LABELS[i.timeline] || i.timeline || "Sin definir";
    grouped[label] = (grouped[label] || 0) + 1;
  });

  const data = Object.entries(grouped)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => {
      const order = ["Feb", "Feb 28", "Q1", "Q2", "S1", "S2", "Sin definir"];
      return order.indexOf(a.name) - order.indexOf(b.name);
    });

  return (
    <Card className="border-0 shadow-sm p-5">
      <h3 className="text-sm font-semibold text-slate-700 mb-4">Iniciativas por período</h3>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} barSize={32}>
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} allowDecimals={false} />
          <Tooltip
            contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.08)" }}
            formatter={(value) => [`${value} iniciativas`]}
          />
          <Bar dataKey="count" radius={[6, 6, 0, 0]}>
            {data.map((_, index) => (
              <Cell key={index} fill={COLORS[index % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}