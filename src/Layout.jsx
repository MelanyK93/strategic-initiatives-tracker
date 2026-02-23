import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Target } from "lucide-react";

export default function Layout({ children, currentPageName }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link to={createPageUrl("Dashboard")} className="flex items-center gap-2.5 hover:opacity-80 transition-opacity">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center">
              <Target className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-slate-800 text-sm tracking-tight">LATAM Action Plan</span>
          </Link>
          <span className="text-xs text-slate-400 hidden sm:block">LT Meeting Salvador 2026</span>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}