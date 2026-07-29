import React from "react";
import { useNavigate } from "react-router-dom";
import { format, parseISO } from "date-fns";
import { FileText } from "lucide-react";

export function CreatedDate({ date }) {
  if (!date) return null;
  let label;
  try {
    label = format(parseISO(date), "d MMM yyyy");
  } catch {
    return null;
  }
  return (
    <span className="text-[11px] text-slate-400">
      Agregada: {label}
    </span>
  );
}

export function VerMinutaButton({ sourceMeeting }) {
  const navigate = useNavigate();
  if (!sourceMeeting) return null;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        navigate(`/MinutaDetail?id=${sourceMeeting}`);
      }}
      className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 hover:text-indigo-700 hover:underline"
    >
      <FileText className="w-3 h-3" /> Ver minuta
    </button>
  );
}