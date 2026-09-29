import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check } from "lucide-react";

const STATUS_OPTIONS = [
  { value: "not_started", label: "Not Started" },
  { value: "in_progress", label: "In Progress" },
  { value: "at_risk", label: "At Risk" },
  { value: "blocked", label: "Blocked" },
  { value: "completed", label: "Completed" },
];

export default function QuickUpdateModal({ initiative, open, onClose }) {
  const queryClient = useQueryClient();
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("not_started");
  const [comments, setComments] = useState("");

  useEffect(() => {
    if (open && initiative) {
      setProgress(initiative.progress || 0);
      setStatus(initiative.status || "not_started");
      setComments(initiative.comments || "");
    }
  }, [open, initiative]);

  const updateMutation = useMutation({
    mutationFn: (data) => base44.entities.Initiative.update(initiative.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["initiatives"] });
      queryClient.invalidateQueries({ queryKey: ["myInitiatives"] });
      onClose();
    },
  });

  if (!initiative) return null;

  const handleSave = () => {
    let finalStatus = status;
    if (progress === 100) finalStatus = "completed";
    else if (progress > 0 && status === "not_started") finalStatus = "in_progress";
    updateMutation.mutate({ progress, status: finalStatus, comments });
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base text-slate-800">Update initiative</DialogTitle>
          <p className="text-xs text-slate-500 line-clamp-2">{initiative.title}</p>
        </DialogHeader>
        <div className="space-y-5 py-2">
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label className="text-xs text-slate-600">Progress</Label>
              <span className="text-sm font-bold text-indigo-600">{progress}%</span>
            </div>
            <Slider value={[progress]} onValueChange={(v) => {
              const newProgress = v[0];
              setProgress(newProgress);
              if (newProgress > 0 && status === "not_started") setStatus("in_progress");
              if (newProgress === 100) setStatus("completed");
            }} max={100} step={5} />
          </div>
          <div className="space-y-2">
            <Label className="text-xs text-slate-600">Status</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-full bg-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-xs text-slate-600">Comments</Label>
            <Textarea
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="Notes or comments..."
              className="bg-white text-sm resize-none"
              rows={3}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} size="sm">Cancel</Button>
          <Button onClick={handleSave} disabled={updateMutation.isPending} size="sm" className="bg-indigo-600 hover:bg-indigo-700">
            <Check className="w-4 h-4 mr-1" />
            {updateMutation.isPending ? "Saving..." : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}