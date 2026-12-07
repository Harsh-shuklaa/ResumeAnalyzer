import { NavLink, Link } from "react-router-dom";
import { LayoutDashboard, Kanban, PlusCircle, History } from "lucide-react";

export const PIPELINE_STATUSES = [
  "Interested",
  "Applied",
  "Under Review",
  "Assessment",
  "Interview Scheduled",
  "Interview Completed",
  "Offer Received",
  "Rejected",
  "Withdrawn",
];

export const WORK_MODES = ["Remote", "Hybrid", "On-site"];
export const EMPLOYMENT_TYPES = ["Full-time", "Internship", "Contract"];
export const APPLICATION_SOURCES = [
  "LinkedIn",
  "Naukri",
  "Indeed",
  "Company Website",
  "Referral",
  "College Placement",
  "Other",
];

export const STATUS_STYLES = {
  Interested: {
    badge: "bg-slate-100 text-slate-700 border-slate-200",
    header: "bg-slate-50 text-slate-700 border-slate-200",
    color: "#64748B",
  },
  Applied: {
    badge: "bg-blue-50 text-blue-700 border-blue-200",
    header: "bg-blue-50 text-blue-700 border-blue-200",
    color: "#2563EB",
  },
  "Under Review": {
    badge: "bg-amber-50 text-amber-700 border-amber-200",
    header: "bg-amber-50 text-amber-700 border-amber-200",
    color: "#D97706",
  },
  Assessment: {
    badge: "bg-violet-50 text-violet-700 border-violet-200",
    header: "bg-violet-50 text-violet-700 border-violet-200",
    color: "#7C3AED",
  },
  "Interview Scheduled": {
    badge: "bg-indigo-50 text-[#5525E8] border-indigo-200",
    header: "bg-indigo-50 text-[#5525E8] border-indigo-200",
    color: "#5525E8",
  },
  "Interview Completed": {
    badge: "bg-cyan-50 text-cyan-700 border-cyan-200",
    header: "bg-cyan-50 text-cyan-700 border-cyan-200",
    color: "#0891B2",
  },
  "Offer Received": {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    header: "bg-emerald-50 text-emerald-700 border-emerald-200",
    color: "#059669",
  },
  Rejected: {
    badge: "bg-rose-50 text-rose-700 border-rose-200",
    header: "bg-rose-50 text-rose-700 border-rose-200",
    color: "#E11D48",
  },
  Withdrawn: {
    badge: "bg-zinc-100 text-zinc-600 border-zinc-200",
    header: "bg-zinc-100 text-zinc-600 border-zinc-200",
    color: "#52525B",
  },
};

export function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.Applied;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${style.badge}`}
    >
      {status}
    </span>
  );
}

const TABS = [
  { to: "/tracker", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/tracker/pipeline", label: "Pipeline", icon: Kanban },
  { to: "/tracker/new", label: "Add Application", icon: PlusCircle },
  { to: "/tracker/history", label: "History", icon: History },
];

export default function TrackerNav({ title, subtitle, rightSlot }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-[#EFEFFF] border border-[#E7E7F5] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#5525E8]">
              Smart Job Tracker
            </span>
          </div>
          <h1 className="text-2xl font-bold text-[#15162B] mt-1">{title}</h1>
          {subtitle && <p className="text-xs sm:text-sm text-[#85869B] mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2">
          {rightSlot || (
            <Link
              to="/tracker/new"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#5525E8] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#461bc9] shadow-sm shadow-[#5525E8]/25 transition"
            >
              <PlusCircle className="w-4 h-4" />
              Add Application
            </Link>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#E7E7F5] bg-white p-1.5 shadow-xs">
        {TABS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                isActive
                  ? "bg-[#5525E8] text-white shadow-xs"
                  : "text-[#85869B] hover:text-[#15162B] hover:bg-[#F7F7FF]"
              }`
            }
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </div>
  );
}
