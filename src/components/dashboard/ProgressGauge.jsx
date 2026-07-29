import React, { useMemo } from "react";

export default function ProgressGauge({ initiatives }) {
  const pct = useMemo(() => {
    if (!initiatives.length) return 0;
    return Math.round(initiatives.reduce((s, i) => s + (i.progress || 0), 0) / initiatives.length);
  }, [initiatives]);

  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm flex flex-col items-center justify-center">
      <h3 className="text-sm font-semibold text-slate-700 mb-4">Avance General del Plan</h3>
      <div className="relative w-44 h-44">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
          <circle cx="80" cy="80" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="12" />
          <circle
            cx="80" cy="80" r={radius} fill="none"
            stroke="url(#gaugeGrad)" strokeWidth="12" strokeLinecap="round"
            strokeDasharray={circumference} strokeDashoffset={offset}
            className="transition-all duration-700"
          />
          <defs>
            <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#8b5cf6" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-bold text-slate-800">{pct}%</span>
          <span className="text-xs text-slate-400 mt-1">{initiatives.length} iniciativas</span>
        </div>
      </div>
    </div>
  );
}