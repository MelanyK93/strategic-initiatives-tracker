import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send } from "lucide-react";

export default function UpdateForm({ onSubmit, isSubmitting }) {
  const [note, setNote] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!note.trim()) return;
    onSubmit(note.trim());
    setNote("");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <Textarea
        placeholder="Agregar una actualización o nota de seguimiento..."
        value={note}
        onChange={(e) => setNote(e.target.value)}
        className="bg-white border-slate-200 min-h-[80px] text-sm resize-none"
      />
      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={!note.trim() || isSubmitting}
          size="sm"
          className="bg-indigo-600 hover:bg-indigo-700 text-xs"
        >
          <Send className="w-3 h-3 mr-1.5" />
          Publicar
        </Button>
      </div>
    </form>
  );
}