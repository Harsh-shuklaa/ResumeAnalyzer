import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  FileText,
  Briefcase,
  Target,
  MessageSquareCode,
  FolderGit2,
  ClipboardCheck,
  Dna,
  Map,
  Pin,
  Sparkles,
} from "lucide-react";
import { fetchDashboardData } from "../services/api";

function getGreeting(name) {
  const hour = new Date().getHours();
  if (hour < 12) return `Good morning, ${name}`;
  if (hour < 17) return `Good afternoon, ${name}`;
  return `Long day, ${name}?`;
}

export default function DashboardPage({ activeReport, history = [] }) {
  const [dash, setDash] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchDashboardData()
      .then((res) => {
        if (active) setDash(res);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const firstName = (dash?.user?.name || "Developer").split(" ")[0];
  const targetRole = dash?.user?.targetRole || "Full Stack Developer";
  const atsScore = dash?.resumeScore ?? activeReport?.ats_breakdown?.final_ats_score ?? 0;
  const overallReadiness =
    dash?.overallReadiness ?? Math.round(dash?.jobReadiness || activeReport?.overall_match_score || 0);
  const skillsCount =
    dash?.skillsIdentified ??
    ((activeReport?.resume_skills?.technical_skills?.length || 0) +
      (activeReport?.resume_skills?.soft_skills?.length || 0));

  const recRoles = dash?.recommendedRoles?.length
    ? dash.recommendedRoles.map((r) => ({ role: r.category, match_pct: r.confidence }))
    : activeReport?.job_recommendations || [];

  const roadmapPct = dash?.roadmapProgressPct ?? 0;
  const latestTest = dash?.latestAssessmentScore || 0;
  const avgInterview = dash?.avgInterviewScore || 0;

  // SVG circular ring calculation
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (Math.min(100, overallReadiness) / 100) * circumference;

  const pinnedModules = [
    { title: "A2Z Career Sheet", sub: "Roadmap", to: "/roadmap", icon: Map },
    { title: "Resume Analyzer", sub: `${atsScore}/100 ATS`, to: "/analyze", icon: FileText },
    { title: "Career DNA", sub: `${skillsCount} skills`, to: "/career-dna", icon: Dna },
    { title: "AI Interview", sub: `${dash?.interviewAttempts || 0} sessions`, to: "/interview", icon: MessageSquareCode },
    { title: "Readiness Test", sub: `${latestTest}% latest`, to: "/assessments", icon: ClipboardCheck },
  ];

  const popularTopics = [
    {
      title: "A2Z Career Roadmap",
      meta1: `${roadmapPct}% completed`,
      meta2: `${dash?.completedTasksCount || 0} tasks done`,
      to: "/roadmap",
      icon: Map,
    },
    {
      title: "AI Interview Room",
      meta1: `${dash?.interviewAttempts || 0} attempts`,
      meta2: `${avgInterview}% avg score`,
      to: "/interview",
      icon: MessageSquareCode,
    },
    {
      title: "Project Quality Analyzer",
      meta1: `${dash?.projectsAnalyzed || 0} repos analyzed`,
      meta2: "GitHub static check",
      to: "/projects",
      icon: FolderGit2,
    },
    {
      title: "Job Match Intelligence",
      meta1: `${recRoles.length} predicted roles`,
      meta2: `${dash?.applicationStats?.total || 0} tracked`,
      to: "/job-matching",
      icon: Briefcase,
    },
  ];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start text-[#F3F4F6]">
      {/* LEFT / CENTER COLUMN (8 cols) */}
      <div className="xl:col-span-8 space-y-6">
        {/* Greeting */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {getGreeting(firstName)}
            </h1>
            <p className="text-xs sm:text-sm text-[#8E929B] mt-1">
              One last push before calling it a day. Target:{" "}
              <span className="text-[#D4A853] font-medium">{targetRole}</span>
            </p>
          </div>
          <Link
            to="/analyze"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#2F3238] bg-[#202226] px-4 py-2 text-xs font-semibold text-white hover:border-[#4A4E57] transition"
          >
            Analyze Resume <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Pinned Modules (TUF Style) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#E5E7EB] flex items-center gap-2">
              <Pin className="w-3.5 h-3.5 text-[#8E929B]" />
              Pinned Modules
            </h2>
            <Link
              to="/career-setup"
              className="rounded-lg border border-[#26282C] bg-[#17191C] px-3 py-1 text-[11px] font-medium text-[#D1D5DB] hover:border-[#3A3D45]"
            >
              Manage
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {pinnedModules.map(({ title, sub, to, icon: Icon }) => (
              <Link
                key={title}
                to={to}
                className="rounded-xl border border-[#23252A] bg-[#17191C] p-3.5 flex items-center gap-3 hover:border-[#3A3D45] transition"
              >
                <div className="tuf-icon-box w-9 h-9 rounded-lg bg-white text-[#111214] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white truncate">{title}</p>
                  <p className="text-[11px] text-[#8E929B] truncate">{sub}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Career DNA Strip */}
        <div className="rounded-xl border border-[#23252A] bg-[#17191C] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs">
            <Target className="w-4 h-4 text-[#D4A853]" />
            <span className="font-semibold text-white">Career DNA &amp; Reality Check</span>
            <span className="text-[#8E929B]">
              {dash?.hasCareerDna ? "Profile synced with resume" : "Not generated yet"}
            </span>
          </div>
          <Link
            to="/career-dna"
            className="text-xs font-semibold text-[#D4A853] hover:underline"
          >
            {dash?.hasCareerDna ? "View DNA →" : "Generate DNA →"}
          </Link>
        </div>

        {/* Explore Career Modules (TUF Popular Topics Grid) */}
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-[#E5E7EB]">Explore Career Modules</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {popularTopics.map(({ title, meta1, meta2, to, icon: Icon }) => (
              <div
                key={title}
                className="rounded-xl border border-[#23252A] bg-[#17191C] p-4 flex flex-col justify-between gap-4 hover:border-[#3A3D45] transition"
              >
                <div className="space-y-3">
                  <div className="tuf-icon-box w-10 h-10 rounded-lg bg-white text-[#111214] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white leading-snug">{title}</h3>
                    <p className="text-[11px] text-[#8E929B] mt-1.5">{meta1}</p>
                    <p className="text-[11px] text-[#8E929B]">{meta2}</p>
                  </div>
                </div>
                <Link
                  to={to}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#2F3238] bg-[#202226] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#2A2D33] transition"
                >
                  Explore <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="rounded-2xl border border-[#23252A] bg-[#17191C] p-5 space-y-3">
          <h2 className="text-sm font-semibold text-white">Recent Activity</h2>
          {loading ? (
            <div className="h-16 bg-[#202226] rounded-xl animate-pulse" />
          ) : dash?.recentActivity?.length ? (
            <ul className="space-y-2">
              {dash.recentActivity.map((act) => (
                <li
                  key={act._id}
                  className="flex items-center justify-between gap-3 text-xs text-[#D1D5DB]"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                    <span className="truncate">
                      <strong className="text-white">{act.action}:</strong> {act.details}
                    </span>
                  </span>
                  {act.createdAt && (
                    <span className="text-[10px] text-[#8E929B] shrink-0">
                      {new Date(act.createdAt).toLocaleDateString()}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          ) : history.length > 0 ? (
            <ul className="space-y-2">
              {history.slice(0, 3).map((item) => (
                <li key={item.id} className="flex items-center justify-between text-xs text-[#D1D5DB]">
                  <span>
                    {item.filename} • {item.predicted_role}
                  </span>
                  <Link to={`/report/${item.id}`} className="text-[#D4A853] font-semibold">
                    {item.overall_match_score}% →
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-[#8E929B]">No activity recorded yet.</p>
          )}
        </div>
      </div>

      {/* RIGHT RAIL (4 cols) — Exact TUF Progress Ring + Focus Card + Daily Practice */}
      <div className="xl:col-span-4 space-y-4">
        {/* Readiness Progress Ring Card */}
        <div className="rounded-2xl border border-[#23252A] bg-[#17191C] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Readiness Progress</h2>
            <span className="text-[11px] text-[#8E929B]">Real DB Score</span>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="relative w-28 h-28 flex items-center justify-center shrink-0">
              <svg className="w-28 h-28 -rotate-90" viewBox="0 0 112 112">
                <circle
                  cx="56"
                  cy="56"
                  r={radius}
                  fill="none"
                  stroke="#26282C"
                  strokeWidth="8"
                />
                <circle
                  cx="56"
                  cy="56"
                  r={radius}
                  fill="none"
                  stroke="#22C55E"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                />
              </svg>
              <div className="absolute text-center">
                <p className="font-mono-num text-xl font-extrabold text-white">
                  {overallReadiness}%
                </p>
                <p className="text-[10px] text-[#8E929B]">Ready</p>
              </div>
            </div>

            <div className="space-y-2.5 flex-1 text-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[#D1D5DB]">
                  <span className="w-2 h-2 rounded-sm bg-emerald-400" />
                  Resume ATS
                </span>
                <span className="font-mono-num font-bold text-white">
                  {atsScore} <span className="text-[#8E929B] font-normal">/ 100</span>
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[#D1D5DB]">
                  <span className="w-2 h-2 rounded-sm bg-amber-400" />
                  Readiness Test
                </span>
                <span className="font-mono-num font-bold text-white">
                  {latestTest} <span className="text-[#8E929B] font-normal">/ 100</span>
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[#D1D5DB]">
                  <span className="w-2 h-2 rounded-sm bg-rose-400" />
                  AI Interview
                </span>
                <span className="font-mono-num font-bold text-white">
                  {avgInterview} <span className="text-[#8E929B] font-normal">/ 100</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Highlight Card (like TUF "One-stop platform" card) */}
        <div className="rounded-2xl border border-[#23252A] bg-[#17191C] p-5 space-y-3">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#202226] border border-[#2F3238] px-2.5 py-0.5 text-[10px] font-semibold text-[#D1D5DB]">
            <Sparkles className="w-3 h-3 text-[#D4A853]" /> Career Insight
          </span>
          <h3 className="text-base font-bold text-white">Ready for your next round?</h3>
          <p className="text-xs text-[#8E929B] leading-relaxed">
            {dash?.weaknesses?.[0] ||
              "Practice all core stages and track your readiness in "}
            {!dash?.weaknesses?.[0] && (
              <span className="text-[#D4A853] font-medium">one place</span>
            )}
            .
          </p>
          <Link
            to="/roadmap"
            className="w-full inline-flex items-center justify-center rounded-xl border border-[#4A3B1E] bg-[#2B2313] px-4 py-2 text-xs font-semibold text-[#D4A853] hover:bg-[#382E18] transition"
          >
            Open A2Z Career Sheet
          </Link>
        </div>

        {/* Daily Practice Card (like TUF "Problem Of The Day") */}
        <div className="rounded-2xl border border-[#23252A] bg-[#17191C] p-5 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-white">Mock Interview Round</h3>
            <p className="text-[11px] text-[#8E929B] mt-0.5">
              {dash?.interviewAttempts || 0} completed • {targetRole}
            </p>
          </div>
          <Link
            to="/interview"
            className="rounded-lg border border-[#2F3238] bg-[#202226] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#2A2D33] shrink-0"
          >
            Start Round
          </Link>
        </div>

        {/* Top Predicted Roles */}
        <div className="rounded-2xl border border-[#23252A] bg-[#17191C] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Recommended Roles</h3>
            <Link to="/job-matching" className="text-[11px] text-[#D4A853] hover:underline">
              See all →
            </Link>
          </div>
          {recRoles.length > 0 ? (
            <div className="space-y-2">
              {recRoles.slice(0, 3).map((r) => (
                <div
                  key={r.role}
                  className="flex items-center justify-between text-xs rounded-lg bg-[#111214] border border-[#23252A] px-3 py-2"
                >
                  <span className="text-[#E5E7EB] font-medium">{r.role}</span>
                  <span className="font-mono-num font-bold text-[#D4A853]">{r.match_pct}%</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#8E929B]">Upload a resume to see ML role fit.</p>
          )}
        </div>
      </div>
    </div>
  );
}
