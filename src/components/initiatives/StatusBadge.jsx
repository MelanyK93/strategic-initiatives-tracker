import React from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const STATUS_MAP = {
  not_started: { label: "Not Started", className: "bg-slate-100 text-slate-600 border-slate-200" },
  in_progress: { label: "In Progress", className: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  completed: { label: "Completed", className: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  at_risk: { label: "At Risk", className: "bg-amber-50 text-amber-700 border-amber-200" },
  blocked: { label: "Blocked", className: "bg-red-50 text-red-700 border-red-200" },
};

const PRIORITY_MAP = {
  high: { label: "High", className: "bg-red-50 text-red-700 border-red-200" },
  medium: { label: "Medium", className: "bg-amber-50 text-amber-700 border-amber-200" },
  low: { label: "Low", className: "bg-slate-50 text-slate-600 border-slate-200" },
};

export function StatusBadge({ status }) {
  const config = STATUS_MAP[status] || STATUS_MAP.not_started;
  return (
    <Badge variant="outline" className={cn("font-medium text-xs px-2.5 py-0.5 border", config.className)}>
      {config.label}
    </Badge>
  );
}

export function PriorityBadge({ priority }) {
  const config = PRIORITY_MAP[priority] || PRIORITY_MAP.medium;
  return (
    <Badge variant="outline" className={cn("font-medium text-xs px-2.5 py-0.5 border", config.className)}>
      {config.label}
    </Badge>
  );
}