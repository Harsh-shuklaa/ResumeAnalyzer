import { useState } from "react";
import { NavLink, Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  Briefcase,
  BarChart2,
  Sparkles,
  Map,
  Kanban,
  Dna,
  MessageSquareCode,
  FolderGit2,
  ClipboardCheck,
  Settings,
  LogOut,
  Search,
  Bell,
  Menu,
  X,
  BookOpen,
  Code2,
} from "lucide-react";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/career-dna", label: "Career DNA", icon: Dna },
  { to: "/analyze", label: "Resume Analysis", icon: FileText },
  { to: "/job-matching", label: "Job Matching", icon: Briefcase },
  { to: "/skill-gap", label: "Skill Gap Analysis", icon: BarChart2 },
  { to: "/resume-improvement", label: "Resume Improvement", icon: Sparkles },
  { to: "/roadmap", label: "Career Roadmap", icon: Map },
  { to: "/languages", label: "Languages", icon: Code2 },
  { to: "/interview", label: "AI Interview", icon: MessageSquareCode },
  { to: "/projects", label: "Project Analyzer", icon: FolderGit2 },
  { to: "/assessments", label: "Readiness Test", icon: ClipboardCheck },
  { to: "/tracker", label: "Job Tracker", icon: Kanban },
];

export default function AppShell({
  children,
  backendReady,
  semanticEngine,
  onRetryHealth,
  user,
  onLogout,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const hideTopNav = pathname.startsWith("/roadmap") || pathname.startsWith("/interview");

  const allRoutes = [...NAV_ITEMS, { to: "/model-lab", label: "Settings & ML Lab", icon: Settings }];
  const trimmedQuery = searchQuery.trim().toLowerCase();
  const matchedRoutes = trimmedQuery
    ? allRoutes.filter((item) => item.label.toLowerCase().includes(trimmedQuery))
    : [];

  const initials = (user?.name || "Developer")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition ${
      isActive
        ? "bg-[#202226] text-white border border-[#2F3238]"
        : "text-[#8E929B] hover:text-white hover:bg-[#1B1D21]"
    }`;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#111214] text-white w-60 shrink-0 select-none border-r border-[#23252A]">
      {/* Brand Logo */}
      <Link
        to="/"
        className="flex items-center gap-2.5 px-5 py-5 border-b border-[#23252A]"
      >
        <div className="w-8 h-8 rounded-lg bg-[#202226] border border-[#2F3238] flex items-center justify-center">
          <Sparkles className="w-4 h-4 text-[#D4A853]" />
        </div>
        <span className="text-base font-bold tracking-tight text-white">SmartHire AI</span>
      </Link>

      {/* Primary Navigation */}
      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setMobileOpen(false)}
            className={navLinkClass}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Bottom Settings / Logout */}
      <div className="px-3 py-4 border-t border-white/10 space-y-1">
        {user?.role === "admin" && (
          <NavLink
            to="/admin/subjects"
            onClick={() => setMobileOpen(false)}
            className={navLinkClass}
          >
            <BookOpen className="w-4 h-4 shrink-0 text-[#D4A853]" />
            <span>Subject Library</span>
          </NavLink>
        )}
        <NavLink
          to="/model-lab"
          onClick={() => setMobileOpen(false)}
          className={navLinkClass}
        >
          <Settings className="w-4 h-4 shrink-0" />
          <span>Settings &amp; ML Lab</span>
        </NavLink>
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            if (onLogout) onLogout();
          }}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium text-[#A3A8C3] hover:text-white hover:bg-white/5 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#0D0E10] text-[#F3F4F6]">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:block sticky top-0 h-screen">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="relative z-10 h-full">{sidebarContent}</div>
          <div
            className="flex-1 bg-black/70 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="absolute top-4 right-4 z-20 p-2 rounded-lg bg-[#181C26] text-white border border-[#2A3040] shadow"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {hideTopNav ? (
          <div className="lg:hidden px-4 pt-3 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="p-2 rounded-lg border border-[#232734] bg-[#17191C] text-[#F3F4F6]"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        ) : (
        /* Top Bar */
        <header className="sticky top-0 z-30 h-16 bg-[#111318]/95 backdrop-blur border-b border-[#232734] px-4 sm:px-7 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-[#232734] text-[#F3F4F6] hover:bg-[#181C26]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && matchedRoutes.length > 0) {
                    navigate(matchedRoutes[0].to);
                    setSearchQuery("");
                  } else if (e.key === "Escape") {
                    setSearchQuery("");
                  }
                }}
                placeholder="Jump to page (e.g. Interview, DNA, Roadmap)..."
                className="w-full rounded-xl border border-[#232734] bg-[#181C26] pl-9 pr-4 py-2 text-xs text-[#F3F4F6] placeholder-[#9CA3AF] focus:outline-none focus:border-[#EA580C] transition"
              />
              {trimmedQuery && (
                <div className="absolute left-0 right-0 top-full mt-1.5 rounded-xl border border-[#232734] bg-[#151821] shadow-xl py-1 z-50">
                  {matchedRoutes.length > 0 ? (
                    matchedRoutes.slice(0, 6).map(({ to, label, icon: Icon }) => (
                      <button
                        key={to}
                        type="button"
                        onClick={() => {
                          navigate(to);
                          setSearchQuery("");
                        }}
                        className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-[#F3F4F6] hover:bg-[#1E2330] transition"
                      >
                        <Icon className="w-3.5 h-3.5 text-[#F97316]" />
                        <span>{label}</span>
                      </button>
                    ))
                  ) : (
                    <p className="px-3.5 py-2 text-xs text-[#9CA3AF]">No matching pages</p>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold border ${
                backendReady === false
                  ? "bg-rose-950/60 text-rose-300 border-rose-800/60"
                  : "bg-emerald-950/60 text-emerald-300 border-emerald-800/60"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  backendReady === false ? "bg-rose-500" : "bg-emerald-400"
                }`}
              />
              {backendReady === false
                ? "ML Offline"
                : semanticEngine === "all-MiniLM-L6-v2"
                ? "ML Ready (MiniLM)"
                : semanticEngine === "lsa-svd"
                ? "ML Ready (LSA-SVD)"
                : "ML Ready"}
            </span>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative p-2 rounded-xl border border-[#232734] bg-[#181C26] text-[#9CA3AF] hover:text-white transition"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#EA580C]" />
              </button>
              {notifOpen && (
                <div className="absolute right-0 top-full mt-2 w-64 rounded-2xl border border-[#232734] bg-[#151821] shadow-xl p-3.5 z-50 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">System Status</span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-[11px] text-[#9CA3AF] hover:text-white"
                    >
                      Close
                    </button>
                  </div>
                  <p className="text-xs text-[#9CA3AF]">
                    {backendReady === false
                      ? "FastAPI ML service (port 8000) is offline. Start uvicorn to run ML analysis."
                      : "ML Engine is online and connected. Check your Dashboard for recent activity."}
                  </p>
                  <Link
                    to="/dashboard"
                    onClick={() => setNotifOpen(false)}
                    className="block text-[11px] font-semibold text-[#F97316] hover:underline"
                  >
                    Go to Dashboard →
                  </Link>
                </div>
              )}
            </div>

            <div
              title={user?.name || "Developer"}
              className="w-9 h-9 rounded-full bg-[#202226] border border-[#2F3238] text-[#D4A853] flex items-center justify-center text-xs font-bold"
            >
              {initials}
            </div>
          </div>
        </header>
        )}

        <main className="flex-1 p-4 sm:p-7 max-w-[1380px] w-full mx-auto">
          {backendReady === false && (
            <div className="mb-5 rounded-xl border border-rose-800/60 bg-rose-950/50 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-rose-200">
              <span>
                <strong>FastAPI ML Service (port 8000) is offline.</strong> Resume analysis &amp;
                semantic matching need FastAPI running:{" "}
                <code className="bg-[#151821] px-1.5 py-0.5 rounded border border-rose-800/60 text-rose-200">
                  uvicorn app.main:app --app-dir backend --port 8000
                </code>
              </span>
              {onRetryHealth && (
                <button
                  type="button"
                  onClick={onRetryHealth}
                  className="rounded-lg bg-[#EA580C] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#DC2626] transition cursor-pointer"
                >
                  Retry Connection
                </button>
              )}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
