import React from "react";
import { Card } from "@/components/ui/card";
import { StatusBadge, PriorityBadge } from "./StatusBadge";
import { MapPin, User, Clock, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function InitiativeCard({ initiative }) {
  return (
    <Link to={createPageUrl("InitiativeDetail") + `?id=${initiative.id}`}>
      <Card className="border-0 shadow-sm hover:shadow-md transition-all duration-300 group cursor-pointer overflow-hidden">
        <div className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-slate-800 text-sm leading-snug group-hover:text-indigo-600 transition-colors line-clamp-2">
                {initiative.title}
              </h3>
              <p className="text-xs text-slate-500 mt-2 line-clamp-2">{initiative.action}</p>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-400 transition-colors flex-shrink-0 mt-1" />
          </div>

          <div className="flex flex-wrap items-center gap-2 mt-4">
            <StatusBadge status={initiative.status} />
            <PriorityBadge priority={initiative.priority} />
          </div>

          <div className="flex flex-wrap items-center gap-4 mt-4 text-xs text-slate-400">
            {initiative.area && (
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                {initiative.area}
              </span>
            )}
            {initiative.country && (
              <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {initiative.country}
              </span>
            )}
            {initiative.responsible && (
              <span className="flex items-center gap-1">
                <User className="w-3 h-3" />
                {initiative.responsible}
              </span>
            )}
            {initiative.timeline && (
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {initiative.timeline}
              </span>
            )}
          </div>

          {/* Progress bar */}
          <div className="mt-4">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[10px] text-slate-400 uppercase tracking-wide">Progreso</span>
              <span className="text-xs font-semibold text-slate-600">{initiative.progress || 0}%</span>
            </div>
            <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500"
                style={{ width: `${initiative.progress || 0}%` }}
              />
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
}