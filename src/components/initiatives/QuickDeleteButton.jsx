import React, { useState } from "react";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function QuickDeleteButton({ onDelete, className }) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  const handleConfirm = async () => {
    setPending(true);
    try {
      await onDelete();
      toast.success("Initiative deleted");
      setOpen(false);
    } catch (e) {
      toast.error("Could not delete initiative");
    } finally {
      setPending(false);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
          className={`inline-flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md p-1.5 transition-colors ${className || ""}`}
          aria-label="Delete initiative"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-56 p-3" align="end" onClick={(e) => e.stopPropagation()}>
        <p className="text-sm font-medium text-slate-800 mb-1">Delete this initiative?</p>
        <p className="text-xs text-slate-500 mb-3">This action cannot be undone.</p>
        <div className="flex gap-2 justify-end">
          <Button variant="outline" size="sm" onClick={() => setOpen(false)} disabled={pending}>Cancel</Button>
          <Button variant="destructive" size="sm" onClick={handleConfirm} disabled={pending}>
            {pending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5 mr-1" />}
            Delete
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}