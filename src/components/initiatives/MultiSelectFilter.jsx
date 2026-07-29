import React from "react";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export default function MultiSelectFilter({ label, options, selected, onChange }) {
  const toggle = (value) => {
    if (selected.includes(value)) {
      onChange(selected.filter((v) => v !== value));
    } else {
      onChange([...selected, value]);
    }
  };

  const displayLabel = selected.length === 0 ? label : `${label} (${selected.length})`;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "flex items-center gap-1.5 px-3 h-9 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap",
            selected.length > 0
              ? "border-indigo-300 text-indigo-600 bg-indigo-50"
              : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
          )}
        >
          {displayLabel}
          <ChevronDown className="w-3.5 h-3.5 opacity-50" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-52 p-1" align="start">
        <div className="max-h-60 overflow-y-auto py-1">
          {options.length === 0 && (
            <p className="text-xs text-slate-400 px-3 py-2">Sin opciones</p>
          )}
          {options.map((opt) => {
            const value = typeof opt === "string" ? opt : opt.value;
            const lbl = typeof opt === "string" ? opt : opt.label;
            const checked = selected.includes(value);
            return (
              <label
                key={value}
                className="flex items-center gap-2 px-3 py-1.5 rounded-md hover:bg-slate-50 cursor-pointer text-xs text-slate-700"
              >
                <Checkbox checked={checked} onCheckedChange={() => toggle(value)} />
                <span>{lbl}</span>
              </label>
            );
          })}
        </div>
        {selected.length > 0 && (
          <div className="border-t border-slate-100 px-2 py-1.5">
            <button
              type="button"
              onClick={() => onChange([])}
              className="text-xs text-slate-500 hover:text-indigo-600"
            >
              Limpiar
            </button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}