import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Save, MapPin, User, Clock, Building2, MessageSquare, Trash2, Pencil, X, Check } from "lucide-react";
import { StatusBadge, PriorityBadge } from "@/components/initiatives/StatusBadge";
import { normalizeResponsible } from "@/lib/responsibleNormalizer";
import UpdateForm from "@/components/initiatives/UpdateForm";
import { format } from "date-fns";

export default function InitiativeDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  const id = urlParams.get("id");
  const queryClient = useQueryClient();

  const { data: initiative, isLoading } = useQuery({
    queryKey: ["initiative", id],
    queryFn: async () => {
      const list = await base44.entities.Initiative.list();
      return list.find((i) => i.id === id);
    },
    enabled: !!id,
  });

  const [form, setForm] = useState(null);
  const [editing, setEditing] = useState(false);

  const TEAM_MEMBERS = [
    "Leo Buque", "Gary Byrne", "Gavin Tierney", "Carlos Porragas",
    "Leticia Berton", "Marco Jasso", "Alfonso Lozano", "Jose Angel de la Fuente",
    "Lucas Ferreira", "Alexandre Arrelaro", "Nelson Oliveira", "Jose Mauro Bertolini",
    "Vitor Semensato", "Gonzalo Rivero", "Carla Krauss", "Flor Porragas",
    "Pat Jennings", "Leticia Oliveira", "Rikson Guerrero", "German Carrillo",
    "Melany Enriquez",
  ];

  const { data: currentUser } = useQuery({
    queryKey: ["currentUser"],
    queryFn: () => base44.auth.me(),
  });

  useEffect(() => {
    if (initiative) {
      setForm({
        title: initiative.title || "",
        area: initiative.area || "",
        country: initiative.country || "",
        responsible: initiative.responsible || "",
        assigned_to: initiative.assigned_to || "",
        action: initiative.action || "",
        timeline: initiative.timeline || "",
        priority: initiative.priority || "medium",
        status: initiative.status || "not_started",
        progress: initiative.progress || 0,
        comments: initiative.comments || "",
      });
    }
  }, [initiative]);

  const deleteMutation = useMutation({
    mutationFn: () => base44.entities.Initiative.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["initiatives"] });
      window.location.href = "/Dashboard";
    },
  });

  const handleDelete = () => {
    if (window.confirm("Are you sure you want to delete this action? This cannot be undone.")) {
      deleteMutation.mutate();
    }
  };

  const updateMutation = useMutation({
    mutationFn: (data) => base44.entities.Initiative.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["initiative", id] });
      queryClient.invalidateQueries({ queryKey: ["initiatives"] });
      setEditing(false);
    },
  });

  const [editingUpdateIdx, setEditingUpdateIdx] = useState(null);
  const [editingUpdateText, setEditingUpdateText] = useState("");

  const addUpdateMutation = useMutation({
    mutationFn: async (note) => {
      const user = await base44.auth.me();
      const updates = [...(initiative.updates || []), {
        date: new Date().toISOString(),
        author: user?.full_name || user?.email || "Anonymous",
        note,
      }];
      return base44.entities.Initiative.update(id, { updates });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["initiative", id] });
      queryClient.invalidateQueries({ queryKey: ["initiatives"] });
    },
  });

  const saveUpdateEdit = useMutation({
    mutationFn: async (realIdx) => {
      const updates = [...(initiative.updates || [])];
      updates[realIdx] = { ...updates[realIdx], note: editingUpdateText };
      return base44.entities.Initiative.update(id, { updates });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["initiative", id] });
      setEditingUpdateIdx(null);
      setEditingUpdateText("");
    },
  });

  const deleteUpdate = useMutation({
    mutationFn: async (realIdx) => {
      const updates = (initiative.updates || []).filter((_, i) => i !== realIdx);
      return base44.entities.Initiative.update(id, { updates });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["initiative", id] });
    },
  });

  const handleSave = () => {
    updateMutation.mutate(form);
  };

  if (isLoading || !form) {
    return (
      <div className="max-w-3xl mx-auto p-6 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  if (!initiative) {
    return (
      <div className="max-w-3xl mx-auto p-6 text-center py-20">
        <p className="text-slate-500">Initiative not found</p>
        <Link to={createPageUrl("Dashboard")}>
          <Button variant="outline" className="mt-4">Back to dashboard</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-1.5 text-sm text-slate-400">
          <Link to={createPageUrl("Dashboard")} className="hover:text-indigo-600 transition-colors flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" />
            Dashboard
          </Link>
          <span>/</span>
          <span className="text-slate-600 font-medium truncate max-w-[200px] sm:max-w-xs">{initiative?.title || "Initiative"}</span>
        </nav>

        {/* Title & Status */}
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              {editing ? (
                <Input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="text-xl font-bold bg-white"
                />
              ) : (
                <h1 className="text-xl font-bold text-slate-800">{initiative.title}</h1>
              )}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
              className="border-red-200 text-red-500 hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
            <Button
              variant={editing ? "default" : "outline"}
              size="sm"
              onClick={editing ? handleSave : () => setEditing(true)}
              disabled={updateMutation.isPending}
              className={editing ? "bg-indigo-600 hover:bg-indigo-700" : ""}
            >
              {editing ? <><Save className="w-3.5 h-3.5 mr-1.5" /> Save</> : "Edit"}
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <StatusBadge status={initiative.status} />
            <PriorityBadge priority={initiative.priority} />
          </div>
        </div>

        {/* Details Card */}
        <Card className="border-0 shadow-sm p-6 space-y-5">
          {editing ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs text-slate-500">Area</Label>
                  <Input value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} className="bg-white" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-slate-500">Country / Region</Label>
                  <Input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className="bg-white" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-slate-500">Responsible(s)</Label>
                  <Input value={form.responsible} onChange={(e) => setForm({ ...form, responsible: e.target.value })} className="bg-white" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-slate-500">Timeline</Label>
                  <Select value={form.timeline || ""} onValueChange={(v) => setForm({ ...form, timeline: v })}>
                    <SelectTrigger className="bg-white"><SelectValue placeholder="Select timeline" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="February">February</SelectItem>
                      <SelectItem value="Q1">Q1</SelectItem>
                      <SelectItem value="Q2">Q2</SelectItem>
                      <SelectItem value="S1">S1</SelectItem>
                      <SelectItem value="S2">S2</SelectItem>
                      <SelectItem value="Q3">Q3</SelectItem>
                      <SelectItem value="Q4">Q4</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {currentUser?.role === "admin" && (
                <div className="space-y-1.5">
                  <Label className="text-xs text-slate-500">Assign to user</Label>
                  <Select value={form.assigned_to || "none"} onValueChange={(v) => setForm({ ...form, assigned_to: v === "none" ? "" : v })}>
                    <SelectTrigger className="bg-white"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Unassigned</SelectItem>
                      {TEAM_MEMBERS.map((name) => (
                        <SelectItem key={name} value={name}>{name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-1.5">
                <Label className="text-xs text-slate-500">Action</Label>
                <Textarea value={form.action} onChange={(e) => setForm({ ...form, action: e.target.value })} className="bg-white min-h-[100px]" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs text-slate-500">Status</Label>
                  <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v, progress: v === "completed" ? 100 : form.progress })}>
                    <SelectTrigger className="bg-white"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="not_started">Not Started</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="at_risk">At Risk</SelectItem>
                      <SelectItem value="blocked">Blocked</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-slate-500">Priority</Label>
                  <Select value={form.priority} onValueChange={(v) => setForm({ ...form, priority: v })}>
                    <SelectTrigger className="bg-white"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label className="text-xs text-slate-500">Progress</Label>
                  <span className="text-sm font-semibold text-slate-700">{form.progress}%</span>
                </div>
                <Slider
                  value={[form.progress]}
                  onValueChange={([v]) => setForm({ ...form, progress: v, status: v === 100 ? "completed" : (v > 0 && (form.status === "not_started" || form.status === "completed") ? "in_progress" : form.status) })}
                  max={100}
                  step={5}
                  className="mt-1"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs text-slate-500">Comments</Label>
                <Textarea value={form.comments} onChange={(e) => setForm({ ...form, comments: e.target.value })} className="bg-white" />
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <InfoItem icon={Building2} label="Area" value={initiative.area} />
                <InfoItem icon={MapPin} label="Country" value={initiative.country} />
                <InfoItem icon={User} label="Responsible" value={normalizeResponsible(initiative.responsible)} />
                <InfoItem icon={Clock} label="Timeline" value={initiative.timeline} />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <InfoItem icon={Clock} label="Date Added" value={initiative.created_date ? format(new Date(initiative.created_date), "dd MMM yyyy") : "—"} />
              </div>

              {initiative.assigned_to && (
                <div className="p-3 rounded-lg bg-indigo-50 border border-indigo-100">
                  <p className="text-xs text-indigo-600 font-medium mb-1">Assigned to:</p>
                  <p className="text-sm text-indigo-800">{initiative.assigned_to}</p>
                </div>
              )}

              <div className="space-y-1.5">
                <p className="text-xs text-slate-400 uppercase tracking-wider">Action</p>
                <p className="text-sm text-slate-700 leading-relaxed">{initiative.action}</p>
              </div>

              {initiative.comments && (
                <div className="space-y-1.5">
                  <p className="text-xs text-slate-400 uppercase tracking-wider">Comments</p>
                  <p className="text-sm text-slate-600">{initiative.comments}</p>
                </div>
              )}

              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-xs text-slate-400 uppercase tracking-wider">Progress</span>
                  <span className="text-sm font-semibold text-slate-700">{initiative.progress || 0}%</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500"
                    style={{ width: `${initiative.progress || 0}%` }}
                  />
                </div>
              </div>
            </>
          )}
        </Card>

        {/* Updates Section */}
        <Card className="border-0 shadow-sm p-6 space-y-5">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-indigo-500" />
            <h2 className="text-sm font-semibold text-slate-700">Updates</h2>
          </div>

          <UpdateForm onSubmit={(note) => addUpdateMutation.mutate(note)} isSubmitting={addUpdateMutation.isPending} />

          {initiative.updates && initiative.updates.length > 0 ? (
            <div className="space-y-3 pt-2">
              {[...initiative.updates].map((update, reversedIdx) => {
                const realIdx = initiative.updates.length - 1 - reversedIdx;
                const isEditingThis = editingUpdateIdx === realIdx;
                return (
                  <div key={reversedIdx} className="flex gap-3 p-3 rounded-lg bg-slate-50">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-semibold text-indigo-600">
                        {(update.author || "A")[0].toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-slate-700">{update.author}</span>
                          <span className="text-[10px] text-slate-400">
                            {update.date ? format(new Date(update.date), "dd MMM yyyy, HH:mm") : ""}
                          </span>
                        </div>
                        <div className="flex gap-1">
                          {isEditingThis ? (
                            <>
                              <button
                                onClick={() => saveUpdateEdit.mutate(realIdx)}
                                className="text-emerald-600 hover:text-emerald-700 p-1"
                                title="Save"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => { setEditingUpdateIdx(null); setEditingUpdateText(""); }}
                                className="text-slate-400 hover:text-slate-600 p-1"
                                title="Cancel"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                onClick={() => { setEditingUpdateIdx(realIdx); setEditingUpdateText(update.note); }}
                                className="text-slate-400 hover:text-indigo-600 p-1"
                                title="Edit"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => { if (window.confirm("Delete this update?")) deleteUpdate.mutate(realIdx); }}
                                className="text-slate-400 hover:text-red-500 p-1"
                                title="Delete"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                      {isEditingThis ? (
                        <Textarea
                          value={editingUpdateText}
                          onChange={(e) => setEditingUpdateText(e.target.value)}
                          className="mt-2 bg-white text-sm min-h-[60px]"
                        />
                      ) : (
                        <p className="text-sm text-slate-600 mt-1">{update.note}</p>
                      )}
                    </div>
                  </div>
                );
              }).reverse()}
            </div>
          ) : (
            <p className="text-xs text-slate-400 text-center py-4">No updates yet</p>
          )}
        </Card>
      </div>
    </div>
  );
}

function InfoItem({ icon: Icon, label, value }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-1.5 text-slate-400">
        <Icon className="w-3 h-3" />
        <span className="text-[10px] uppercase tracking-wider">{label}</span>
      </div>
      <p className="text-sm font-medium text-slate-700">{value || "—"}</p>
    </div>
  );
}