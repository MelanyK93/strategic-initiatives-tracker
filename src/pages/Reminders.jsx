import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Bell, Send, Mail, Users, CheckCircle2, Clock, AlertTriangle } from "lucide-react";
import { format } from "date-fns";

export default function Reminders() {
  const queryClient = useQueryClient();

  const { data: currentUser } = useQuery({
    queryKey: ["currentUser"],
    queryFn: () => base44.auth.me(),
  });

  const { data: users = [] } = useQuery({
    queryKey: ["users"],
    queryFn: () => base44.entities.User.list(),
    enabled: currentUser?.role === "admin",
  });

  const { data: initiatives = [] } = useQuery({
    queryKey: ["initiatives"],
    queryFn: () => base44.entities.Initiative.list(),
    enabled: currentUser?.role === "admin",
  });

  const [form, setForm] = useState({
    recipient: "all",
    subject: "",
    message: "",
    type: "reminder",
  });
  const [sent, setSent] = useState([]);
  const [sending, setSending] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  if (!currentUser) return null;
  if (currentUser.role !== "admin") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-slate-500">Access restricted to administrators.</p>
      </div>
    );
  }

  const atRiskCount = initiatives.filter((i) => i.status === "at_risk" || i.status === "blocked").length;
  const pendingCount = initiatives.filter((i) => i.status === "not_started" || i.status === "in_progress").length;

  const recipientOptions = [
    { value: "all", label: "All users" },
    ...users.map((u) => ({ value: u.email, label: `${u.full_name || u.email}` })),
  ];

  const handleSend = async () => {
    if (!form.subject.trim() || !form.message.trim()) return;
    setSending(true);
    try {
      const targets = form.recipient === "all"
        ? users.map((u) => u.email)
        : [form.recipient];

      await Promise.all(
        targets.map((email) =>
          base44.integrations.Core.SendEmail({
            to: email,
            subject: form.subject,
            body: form.message,
          })
        )
      );

      const logEntry = {
        ...form,
        sentAt: new Date().toISOString(),
        recipientLabel: recipientOptions.find((r) => r.value === form.recipient)?.label || form.recipient,
      };
      setSent((prev) => [logEntry, ...prev]);
      setSuccessMsg(`Message sent to ${logEntry.recipientLabel}!`);
      setForm({ recipient: "all", subject: "", message: "", type: "reminder" });
      setTimeout(() => setSuccessMsg(""), 4000);
    } catch (e) {
      console.error(e);
    } finally {
      setSending(false);
    }
  };

  const typeIcons = {
    reminder: <Bell className="w-3.5 h-3.5 text-amber-500" />,
    bulletin: <Mail className="w-3.5 h-3.5 text-indigo-500" />,
    alert: <AlertTriangle className="w-3.5 h-3.5 text-red-500" />,
  };

  const quickMessages = [
    {
      label: "Monthly progress reminder",
      subject: "📋 Monthly Progress Update Reminder",
      message: "Hi team,\n\nPlease remember to update the progress of your assigned initiatives in the LATAM Action Plan 2026 app.\n\nMake sure to post any updates, change the status, and adjust the progress percentage accordingly.\n\nThank you!",
      type: "reminder",
    },
    {
      label: "At-risk initiatives alert",
      subject: "⚠️ At-Risk Initiatives – Action Required",
      message: `Hi team,\n\nThere are currently ${atRiskCount} initiatives marked as At Risk or Blocked. Please review them urgently and take action to unblock progress.\n\nYour attention is needed immediately.\n\nThank you.`,
      type: "alert",
    },
    {
      label: "Q2 follow-up bulletin",
      subject: "📊 Q2 Follow-Up Bulletin – LATAM Action Plan 2026",
      message: "Dear team,\n\nWe are now entering Q2. Please ensure your initiatives are on track and reflect the correct status.\n\nKey actions:\n• Update progress %\n• Post a status update note\n• Flag any blockers or risks\n\nLet's keep the momentum going!",
      type: "bulletin",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50/50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-6">

        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center">
            <Bell className="w-4.5 h-4.5 text-white w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">Reminders & Bulletins</h1>
            <p className="text-xs text-slate-500">Send notifications and follow-up emails to your team</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <Card className="border-0 shadow-sm p-4 flex items-center gap-3">
            <Users className="w-8 h-8 text-indigo-400 bg-indigo-50 rounded-lg p-1.5" />
            <div>
              <p className="text-lg font-bold text-slate-800">{users.length}</p>
              <p className="text-[11px] text-slate-500">Active users</p>
            </div>
          </Card>
          <Card className="border-0 shadow-sm p-4 flex items-center gap-3">
            <AlertTriangle className="w-8 h-8 text-amber-400 bg-amber-50 rounded-lg p-1.5" />
            <div>
              <p className="text-lg font-bold text-slate-800">{atRiskCount}</p>
              <p className="text-[11px] text-slate-500">At risk / Blocked</p>
            </div>
          </Card>
          <Card className="border-0 shadow-sm p-4 flex items-center gap-3">
            <Clock className="w-8 h-8 text-blue-400 bg-blue-50 rounded-lg p-1.5" />
            <div>
              <p className="text-lg font-bold text-slate-800">{pendingCount}</p>
              <p className="text-[11px] text-slate-500">In progress</p>
            </div>
          </Card>
        </div>

        {/* Quick templates */}
        <Card className="border-0 shadow-sm p-5 space-y-3">
          <p className="text-sm font-semibold text-slate-700">Quick Templates</p>
          <div className="flex flex-wrap gap-2">
            {quickMessages.map((q) => (
              <button
                key={q.label}
                onClick={() => setForm({ ...form, subject: q.subject, message: q.message, type: q.type })}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 bg-white text-xs text-slate-600 hover:border-indigo-300 hover:text-indigo-600 transition-colors"
              >
                {typeIcons[q.type]}
                {q.label}
              </button>
            ))}
          </div>
        </Card>

        {/* Compose */}
        <Card className="border-0 shadow-sm p-5 space-y-4">
          <p className="text-sm font-semibold text-slate-700">Compose Message</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs text-slate-500">Recipient</Label>
              <Select value={form.recipient} onValueChange={(v) => setForm({ ...form, recipient: v })}>
                <SelectTrigger className="bg-white"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {recipientOptions.map((r) => (
                    <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-slate-500">Type</Label>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                <SelectTrigger className="bg-white"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="reminder">🔔 Reminder</SelectItem>
                  <SelectItem value="bulletin">📧 Bulletin</SelectItem>
                  <SelectItem value="alert">⚠️ Alert</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-slate-500">Subject</Label>
            <Input
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="Email subject..."
              className="bg-white"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-slate-500">Message</Label>
            <Textarea
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Write your message here..."
              className="bg-white min-h-[140px]"
            />
          </div>

          {successMsg && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
              <CheckCircle2 className="w-4 h-4" />
              {successMsg}
            </div>
          )}

          <Button
            onClick={handleSend}
            disabled={sending || !form.subject.trim() || !form.message.trim()}
            className="w-full bg-indigo-600 hover:bg-indigo-700"
          >
            <Send className="w-4 h-4 mr-2" />
            {sending ? "Sending..." : "Send Message"}
          </Button>
        </Card>

        {/* Send log */}
        {sent.length > 0 && (
          <Card className="border-0 shadow-sm p-5 space-y-3">
            <p className="text-sm font-semibold text-slate-700">Sent this session</p>
            <div className="space-y-2">
              {sent.map((s, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-slate-50">
                  <div className="mt-0.5">{typeIcons[s.type]}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-700 truncate">{s.subject}</p>
                    <p className="text-xs text-slate-400">To: {s.recipientLabel} · {format(new Date(s.sentAt), "dd MMM, HH:mm")}</p>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                </div>
              ))}
            </div>
          </Card>
        )}

      </div>
    </div>
  );
}