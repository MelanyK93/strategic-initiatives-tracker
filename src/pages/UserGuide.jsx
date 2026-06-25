import React, { useState } from "react";
import { ChevronDown, ChevronRight, LayoutDashboard, Calendar, BarChart3, Target, Plus, Filter, Download, Users, CheckCircle2, AlertTriangle, Clock, Edit, MessageSquare, TrendingUp, Search, ClipboardList } from "lucide-react";
import { cn } from "@/lib/utils";

const sections = [
  {
    id: "overview",
    icon: Target,
    title: "Overview",
    color: "bg-indigo-100 text-indigo-700",
    content: (
      <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
        <p>
          <strong>LATAM Action Plan 2026</strong> is a strategic initiative tracking tool designed for the LATAM team.
          It allows you to monitor, update, and analyze all strategic objectives across countries and business areas.
        </p>
        <p>The app is organized into 4 main sections accessible from the top navigation bar:</p>
        <ul className="list-disc list-inside space-y-1 ml-2">
          <li><strong>Dashboard</strong> – Overview of all initiatives with filters, inline editing, and exports</li>
          <li><strong>Calendar</strong> – Initiatives grouped by execution period</li>
          <li><strong>Gantt</strong> – Visual timeline chart by period</li>
          <li><strong>Meeting Summary</strong> – Meeting minutes (Minutas) organized by date</li>
          <li><strong>Guide</strong> – This in-app help section</li>
        </ul>
      </div>
    ),
  },
  {
    id: "dashboard",
    icon: LayoutDashboard,
    title: "Dashboard",
    color: "bg-violet-100 text-violet-700",
    content: (
      <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
        <p>The Dashboard is your main workspace. It shows a summary of all initiatives and lets you search, filter, and export.</p>

        <div>
          <h4 className="font-semibold text-slate-700 mb-2 flex items-center gap-2"><TrendingUp className="w-4 h-4" /> Stat Cards</h4>
          <p>At the top you'll see 4 summary cards:</p>
          <ul className="list-disc list-inside ml-2 space-y-1 mt-1">
            <li><strong>Total</strong> – All registered initiatives</li>
            <li><strong>In Progress</strong> – Currently active ones</li>
            <li><strong>Completed</strong> – Finished initiatives</li>
            <li><strong>At Risk</strong> – Initiatives marked as "At Risk" or "Blocked"</li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-slate-700 mb-2 flex items-center gap-2"><Filter className="w-4 h-4" /> Filters</h4>
          <p>Use the filter bar to narrow down the list by:</p>
          <ul className="list-disc list-inside ml-2 space-y-1 mt-1">
            <li><strong>Search</strong> – Free text search across title, action, responsible, area, and country</li>
            <li><strong>Status</strong> – Not Started, In Progress, Completed, At Risk, Blocked</li>
            <li><strong>Priority</strong> – High, Medium, Low</li>
            <li><strong>Area</strong> – Business area (BD, Commercial, Operations, etc.)</li>
            <li><strong>Country</strong> – Specific country or region</li>
            <li><strong>Timeline</strong> – Quarter or semester (Q1, Q2, S1, etc.)</li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-slate-700 mb-2 flex items-center gap-2"><Download className="w-4 h-4" /> Export</h4>
          <p>Use the <strong>Download Summary PDF</strong> or <strong>Download Excel</strong> buttons to export the current filtered list. The export respects all active filters.</p>
        </div>

        <div>
          <h4 className="font-semibold text-slate-700 mb-2 flex items-center gap-2"><TrendingUp className="w-4 h-4" /> Global Progress Bar</h4>
          <p>Below the stat cards, a <strong>global progress bar</strong> shows the overall completion percentage across all visible initiatives, with a color-coded breakdown by status.</p>
        </div>

        <div>
          <h4 className="font-semibold text-slate-700 mb-2">Inline Editing (Quick Updates)</h4>
          <p>You can update an initiative directly from the table without opening its detail page:</p>
          <ul className="list-disc list-inside ml-2 space-y-1 mt-1">
            <li><strong>Status</strong> – Use the dropdown in the Status column to change it instantly. Marking as <em>Completed</em> automatically sets progress to 100%.</li>
            <li><strong>Progress</strong> – Click the progress bar or percentage to type a new value (0–100%). Setting it to 100% also marks the initiative as Completed.</li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-slate-700 mb-2">Opening an Initiative</h4>
          <p>Click on any initiative title in the table to open its detail view, where you can see all information and add updates.</p>
        </div>
      </div>
    ),
  },
  {
    id: "initiative-detail",
    icon: Edit,
    title: "Initiative Detail",
    color: "bg-blue-100 text-blue-700",
    content: (
      <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
        <p>Click any initiative title to open its full detail page. A <strong>breadcrumb</strong> at the top lets you navigate back to the Dashboard at any time. Here you can:</p>

        <div>
          <h4 className="font-semibold text-slate-700 mb-2">View & Edit Fields</h4>
          <ul className="list-disc list-inside ml-2 space-y-1">
            <li><strong>Title & Action</strong> – The initiative name and its detailed description</li>
            <li><strong>Status</strong> – Current state (Not Started, In Progress, Completed, At Risk, Blocked)</li>
            <li><strong>Priority</strong> – High, Medium, or Low</li>
            <li><strong>Progress</strong> – Percentage complete (0–100%)</li>
            <li><strong>Area</strong> – Business area responsible</li>
            <li><strong>Country</strong> – Country or region</li>
            <li><strong>Responsible</strong> – Person(s) responsible</li>
            <li><strong>Timeline</strong> – Target quarter/semester</li>
            <li><strong>Comments</strong> – Free-form notes</li>
          </ul>
          <p className="mt-2">Click <strong>Edit</strong> to modify any field, then <strong>Save</strong> to confirm.</p>
        </div>

        <div>
          <h4 className="font-semibold text-slate-700 mb-2 flex items-center gap-2"><MessageSquare className="w-4 h-4" /> Status Updates</h4>
          <p>At the bottom of the detail page, you can add updates/notes. Each update is logged with your name and the date. This creates a history trail of progress.</p>
        </div>
      </div>
    ),
  },
  {
    id: "statuses",
    icon: CheckCircle2,
    title: "Statuses & Priorities",
    color: "bg-emerald-100 text-emerald-700",
    content: (
      <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
        <div>
          <h4 className="font-semibold text-slate-700 mb-2">Statuses</h4>
          <div className="space-y-2">
            {[
              { label: "Not Started", color: "bg-slate-100 text-slate-600", desc: "Initiative has been registered but work hasn't begun yet." },
              { label: "In Progress", color: "bg-blue-100 text-blue-700", desc: "Actively being worked on." },
              { label: "Completed", color: "bg-emerald-100 text-emerald-700", desc: "The initiative has been successfully finished." },
              { label: "At Risk", color: "bg-amber-100 text-amber-700", desc: "There are blockers or delays that may prevent completion." },
              { label: "Blocked", color: "bg-red-100 text-red-700", desc: "Work is fully stopped due to a dependency or issue." },
            ].map(s => (
              <div key={s.label} className="flex items-start gap-3">
                <span className={cn("text-xs font-medium px-2 py-0.5 rounded-full shrink-0 mt-0.5", s.color)}>{s.label}</span>
                <span>{s.desc}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-semibold text-slate-700 mb-2">Priorities</h4>
          <div className="space-y-2">
            {[
              { label: "High", color: "bg-red-100 text-red-700", desc: "Critical — requires immediate attention and resources." },
              { label: "Medium", color: "bg-yellow-100 text-yellow-700", desc: "Important but not urgent." },
              { label: "Low", color: "bg-green-100 text-green-700", desc: "Nice to have; lower urgency." },
            ].map(p => (
              <div key={p.label} className="flex items-start gap-3">
                <span className={cn("text-xs font-medium px-2 py-0.5 rounded-full shrink-0 mt-0.5", p.color)}>{p.label}</span>
                <span>{p.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "calendar",
    icon: Calendar,
    title: "Calendar View",
    color: "bg-pink-100 text-pink-700",
    content: (
      <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
        <p>The <strong>Calendar</strong> page groups all initiatives by their execution period (Q1, Q2, S1, S2, etc.).</p>
        <p>Each period shows a card for every initiative with its title, status badge, priority, and progress. Use this view to get a quick sense of what's happening in each quarter.</p>
        <p>Click any initiative card to open its detail page.</p>
      </div>
    ),
  },
  {
    id: "gantt",
    icon: BarChart3,
    title: "Gantt Chart",
    color: "bg-orange-100 text-orange-700",
    content: (
      <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
        <p>The <strong>Gantt</strong> page shows a visual timeline of all initiatives grouped into columns by period.</p>
        <p>You can filter by <strong>Area</strong> and <strong>Country</strong> using the dropdowns at the top to focus on specific segments.</p>
        <p>Each initiative row shows its title and status, and clicking it takes you to the detail page.</p>
      </div>
    ),
  },
  {
    id: "admin",
    icon: Users,
    title: "Administration (Admins Only)",
    color: "bg-slate-100 text-slate-700",
    content: (
      <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
        <p>Admin-level tools are available directly within the Dashboard for users with the Admin role.</p>

        <div>
          <h4 className="font-semibold text-slate-700 mb-2 flex items-center gap-2"><Plus className="w-4 h-4" /> Creating Initiatives</h4>
          <p>Use the <strong>"New Initiative"</strong> button on the Dashboard to create a new strategic initiative. Fill in the title, action, area, country, responsible person, timeline, status, and priority.</p>
        </div>

        <div>
          <h4 className="font-semibold text-slate-700 mb-2 flex items-center gap-2"><Users className="w-4 h-4" /> Managing Users</h4>
          <p>The Admin panel also lets you invite new team members and assign them as regular Users or Admins. Only invited members can access the app.</p>
        </div>
      </div>
    ),
  },
  {
    id: "global-search",
    icon: Search,
    title: "Global Search",
    color: "bg-cyan-100 text-cyan-700",
    content: (
      <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
        <p>Use the <strong>Search</strong> button in the top navigation bar, or press <strong>⌘K</strong> (Mac) / <strong>Ctrl+K</strong> (Windows), to open the global search.</p>
        <p>It lets you instantly find any initiative by title, action, responsible person, area, or country — and jump straight to its detail page.</p>
      </div>
    ),
  },
  {
    id: "meeting-summary",
    icon: ClipboardList,
    title: "Meeting Summary (Minutas)",
    color: "bg-teal-100 text-teal-700",
    content: (
      <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
        <p>The <strong>Meeting Summary</strong> section stores meeting minutes (Minutas) organized by date.</p>
        <ul className="list-disc list-inside ml-2 space-y-1 mt-1">
          <li>Select a date on the calendar to view that meeting's notes, decisions, and open questions.</li>
          <li>Dates with saved minutes are marked with a dot indicator.</li>
          <li>Download a meeting summary as a <strong>PDF</strong> using the download button.</li>
          <li>Create new meeting notes by selecting a date and filling in the form.</li>
        </ul>
      </div>
    ),
  },
  {
    id: "tips",
    icon: AlertTriangle,
    title: "Tips & Best Practices",
    color: "bg-yellow-100 text-yellow-700",
    content: (
      <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
        <ul className="space-y-3">
          <li className="flex gap-2"><span className="text-yellow-500 font-bold shrink-0">→</span> <span><strong>Keep progress updated regularly</strong> — even a quick status update helps the whole team stay aligned.</span></li>
          <li className="flex gap-2"><span className="text-yellow-500 font-bold shrink-0">→</span> <span><strong>Use the Updates section</strong> on each initiative to log blockers or milestones. It creates a useful audit trail.</span></li>
          <li className="flex gap-2"><span className="text-yellow-500 font-bold shrink-0">→</span> <span><strong>Mark at-risk initiatives early</strong> — don't wait until something is fully blocked to flag it.</span></li>
          <li className="flex gap-2"><span className="text-yellow-500 font-bold shrink-0">→</span> <span><strong>Use filters before exporting</strong> — you can generate a targeted PDF or Excel for a specific country, area, or timeline.</span></li>
          <li className="flex gap-2"><span className="text-yellow-500 font-bold shrink-0">→</span> <span><strong>Timeline field</strong> should follow the format: Q1, Q2, Q3, Q4, S1, S2 — for consistent Gantt/Calendar grouping.</span></li>
        </ul>
      </div>
    ),
  },
];

function AccordionSection({ section, isOpen, onToggle }) {
  const Icon = section.icon;
  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-slate-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center shrink-0", section.color)}>
            <Icon className="w-4 h-4" />
          </div>
          <span className="font-semibold text-slate-800">{section.title}</span>
        </div>
        {isOpen ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
      </button>
      {isOpen && (
        <div className="px-5 pb-5 pt-1 border-t border-slate-100">
          {section.content}
        </div>
      )}
    </div>
  );
}

export default function UserGuide() {
  const [openSection, setOpenSection] = useState("overview");

  return (
    <div className="min-h-screen bg-slate-50/50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center mx-auto">
            <Target className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">User Guide</h1>
          <p className="text-sm text-slate-500">LATAM Action Plan 2026 — LT Meeting Salvador</p>
        </div>

        {/* Sections */}
        <div className="space-y-3">
          {sections.map((section) => (
            <AccordionSection
              key={section.id}
              section={section}
              isOpen={openSection === section.id}
              onToggle={() => setOpenSection(openSection === section.id ? null : section.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}