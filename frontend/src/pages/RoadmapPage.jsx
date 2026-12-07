import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Check,
  ArrowRight,
  Sparkles,
  RefreshCw,
  Flame,
  Target,
  Sliders,
  ClipboardCheck,
  ChevronDown,
  ChevronRight,
  FileText,
  Youtube,
  Code2,
  Bookmark,
  Search,
  Lock,
  ExternalLink,
} from "lucide-react";
import {
  fetchRoadmapDashboard,
  generateCareerRoadmap,
  toggleRoadmapTask,
  updateRoadmapModuleStatus,
} from "../services/api";

export default function RoadmapPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [expandedPhases, setExpandedPhases] = useState({});
  const [expandedModules, setExpandedModules] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [difficultyFilter, setDifficultyFilter] = useState("All");
  const [error, setError] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const loadDashboard = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetchRoadmapDashboard();
      setData(res);
      if (res?.phases?.length) {
        const activePhase =
          res.phases.find((p) => p.status === "in_progress" || p.status === "needs_revision") ||
          res.phases[0];
        if (activePhase) {
          setExpandedPhases({ [activePhase._id]: true });
          if (activePhase.modules?.[0]) {
            setExpandedModules({ [activePhase.modules[0]._id]: true });
          }
        }
      }
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Failed to load Career Roadmap.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    setError("");
    setStatusMsg("");
    try {
      const res = await generateCareerRoadmap();
      setData(res);
      if (res?.phases?.[0]) {
        setExpandedPhases({ [res.phases[0]._id]: true });
        if (res.phases[0].modules?.[0]) {
          setExpandedModules({ [res.phases[0].modules[0]._id]: true });
        }
      }
      setStatusMsg(
        `Roadmap v${res?.roadmap?.roadmapVersion || 1} generated for ${res?.metrics?.targetJobRole}.`
      );
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Failed to generate roadmap.");
    } finally {
      setGenerating(false);
    }
  };

  const handleModuleStatus = async (moduleId, status) => {
    try {
      const res = await updateRoadmapModuleStatus(moduleId, status);
      setData(res);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Failed to update module.");
    }
  };

  const handleToggleTask = async (taskId) => {
    try {
      const res = await toggleRoadmapTask(taskId);
      setData(res);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Failed to update task.");
    }
  };

  const togglePhase = (phaseId) => {
    setExpandedPhases((prev) => ({ ...prev, [phaseId]: !prev[phaseId] }));
  };

  const toggleModule = (modId) => {
    setExpandedModules((prev) => ({ ...prev, [modId]: !prev[modId] }));
  };

  const expandAll = (open) => {
    const pNext = {};
    const mNext = {};
    (data?.phases || []).forEach((p) => {
      pNext[p._id] = open;
      (p.modules || []).forEach((m) => {
        mNext[m._id] = open;
      });
    });
    setExpandedPhases(pNext);
    setExpandedModules(mNext);
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-16 rounded-2xl bg-[#17191C] border border-[#23252A] animate-pulse" />
        <div className="h-24 rounded-2xl bg-[#17191C] border border-[#23252A] animate-pulse" />
        <div className="h-80 rounded-2xl bg-[#17191C] border border-[#23252A] animate-pulse" />
      </div>
    );
  }

  const profile = data?.profile;
  const roadmap = data?.roadmap;
  const phases = data?.phases || [];
  const metrics = data?.metrics || {};
  const tasks = data?.tasks || [];

  const totalTasksCount = tasks.length || phases.reduce((s, p) => s + (p.totalTasks || 0), 0);
  const completedTasksCount =
    tasks.filter((t) => t.completed).length ||
    phases.reduce((s, p) => s + (p.completedTasks || 0), 0);
  const overallPct =
    metrics.overallCompletionPct ??
    (totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0);

  const qLower = searchQuery.trim().toLowerCase();

  // Compute real difficulty-tier counts from tasks (falling back to module difficulty)
  const tierStats = { Beginner: { done: 0, total: 0 }, Intermediate: { done: 0, total: 0 }, Advanced: { done: 0, total: 0 } };
  phases.forEach((p) => {
    (p.modules || []).forEach((m) => {
      const modTasks = tasks.filter((t) => String(t.moduleId) === String(m._id));
      if (modTasks.length > 0) {
        modTasks.forEach((t) => {
          const tier = tierStats[t.difficulty] ? t.difficulty : tierStats[m.difficulty] ? m.difficulty : "Intermediate";
          tierStats[tier].total += 1;
          if (t.completed) tierStats[tier].done += 1;
        });
      } else {
        const tier = tierStats[m.difficulty] ? m.difficulty : "Intermediate";
        tierStats[tier].total += 1;
        if (m.status === "completed") tierStats[tier].done += 1;
      }
    });
  });

  const pctOf = (d, t) => (t > 0 ? Math.round((d / t) * 100) : 0);

  return (
    <div className="space-y-5 text-[#F3F4F6]">
      {/* TUF Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-[#8E929B]">
          <Link to="/dashboard" className="hover:text-white transition">
            Prep Hub
          </Link>
          <span>/</span>
          <span>Career Sheet</span>
          <span>/</span>
          <span className="text-white font-semibold">
            {metrics.targetJobRole || "Developer"} A2Z Sheet
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/career-setup"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#26282C] bg-[#17191C] px-2.5 py-1 text-[11px] font-medium text-[#D1D5DB] hover:border-[#3A3D45]"
          >
            <Sliders className="w-3 h-3 text-[#8E929B]" />
            Setup
          </Link>
          <Link
            to="/assessments"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#26282C] bg-[#17191C] px-2.5 py-1 text-[11px] font-medium text-[#D1D5DB] hover:border-[#3A3D45]"
          >
            <ClipboardCheck className="w-3 h-3 text-[#8E929B]" />
            Readiness Test
          </Link>
          <button
            type="button"
            disabled={generating}
            onClick={handleGenerate}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2F3238] bg-[#202226] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#2A2D33] cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3 h-3 ${generating ? "animate-spin" : ""}`} />
            {generating ? "Generating..." : roadmap ? "Regenerate" : "Generate"}
          </button>
        </div>
      </div>

      {/* TUF Sheet Hero: Left Title/Desc + Right Overall Progress Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-3 pt-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            {metrics.targetJobRole ? `${metrics.targetJobRole} A2Z Sheet` : "Career A2Z Sheet"}
          </h1>
          <p className="text-xs sm:text-sm text-[#9CA3AF] leading-relaxed max-w-2xl">
            Master every topic in a clear sequence, from DSA &amp; CS fundamentals to production
            projects. Solve curated LeetCode &amp; GeeksforGeeks problems, track progress, and verify
            readiness in AI Interviews.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
            <span className="inline-flex items-center gap-1.5 text-emerald-400 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              {metrics.currentStreak || 0} day streak active
            </span>
            {roadmap?.roadmapVersion && (
              <span className="text-[#8E929B]">Sheet v{roadmap.roadmapVersion}</span>
            )}
          </div>
        </div>

        {/* Right Overall Progress Box */}
        <div className="lg:col-span-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
            <span>Overall Progress</span>
            <span className="font-mono-num text-[#D4A853] font-semibold">{overallPct}%</span>
          </div>
          <div className="rounded-2xl border border-[#23252A] bg-[#141518] p-5 space-y-4">
            <div className="flex items-center gap-4">
              <div className="shrink-0">
                <span className="font-mono-num text-3xl font-extrabold text-white">
                  {completedTasksCount}
                </span>
                <span className="font-mono-num text-sm text-[#8E929B]">
                  {" "}/ {totalTasksCount}
                </span>
              </div>
              <div className="flex-1 h-2 rounded-full bg-[#26282C] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#2563EB] transition-all duration-300"
                  style={{ width: `${overallPct}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-1">
              <div className="space-y-1.5">
                <p className="font-mono-num text-xs font-semibold text-[#E5E7EB]">
                  {tierStats.Beginner.done}{" "}
                  <span className="text-[#6B7280] font-normal">/ {tierStats.Beginner.total}</span>
                </p>
                <div className="h-1.5 rounded-full bg-[#26282C] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#22C55E]"
                    style={{ width: `${pctOf(tierStats.Beginner.done, tierStats.Beginner.total)}%` }}
                  />
                </div>
                <p className="text-[10px] text-[#8E929B]">Beginner</p>
              </div>

              <div className="space-y-1.5">
                <p className="font-mono-num text-xs font-semibold text-[#E5E7EB]">
                  {tierStats.Intermediate.done}{" "}
                  <span className="text-[#6B7280] font-normal">/ {tierStats.Intermediate.total}</span>
                </p>
                <div className="h-1.5 rounded-full bg-[#26282C] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#EAB308]"
                    style={{ width: `${pctOf(tierStats.Intermediate.done, tierStats.Intermediate.total)}%` }}
                  />
                </div>
                <p className="text-[10px] text-[#8E929B]">Intermediate</p>
              </div>

              <div className="space-y-1.5">
                <p className="font-mono-num text-xs font-semibold text-[#E5E7EB]">
                  {tierStats.Advanced.done}{" "}
                  <span className="text-[#6B7280] font-normal">/ {tierStats.Advanced.total}</span>
                </p>
                <div className="h-1.5 rounded-full bg-[#26282C] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#EF4444]"
                    style={{ width: `${pctOf(tierStats.Advanced.done, tierStats.Advanced.total)}%` }}
                  />
                </div>
                <p className="text-[10px] text-[#8E929B]">Advanced</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle TUF Gold Strip */}
      <div className="border-t border-b border-[#23252A] py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <p className="text-[#9CA3AF]">
          <span className="font-bold text-[#D4A853]">SMART PREP</span> — Curated LeetCode/GFG
          problems, CS notes &amp; AI mock interviews in one place to track real readiness.
        </p>
        <Link to="/interview" className="text-[11px] font-semibold text-[#D4A853] hover:underline">
          Practice AI Interview →
        </Link>
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-emerald-800/60 bg-emerald-950/40 px-4 py-2.5 text-xs text-emerald-300">
          {statusMsg}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-800/60 bg-rose-950/40 px-4 py-3 text-xs text-rose-300">
          {error}
        </div>
      )}

      {/* Onboarding Banner */}
      {(!profile?.setupCompleted || !roadmap) && (
        <div className="rounded-2xl border border-[#2F3238] bg-[#17191C] p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#D4A853]" />
              {!profile?.setupCompleted
                ? "Step 1: Complete Your Career Profile Setup"
                : "Ready to Generate Your Syllabus"}
            </h2>
            <p className="text-xs text-[#8E929B]">
              {!profile?.setupCompleted
                ? "Set your target role, skills, and daily study hours to unlock your personalized syllabus."
                : "Click Generate to build your structured step-by-step syllabus."}
            </p>
          </div>
          <div className="flex gap-2">
            {!profile?.setupCompleted && (
              <Link
                to="/career-setup"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#4A3B1E] bg-[#2B2313] px-4 py-2 text-xs font-semibold text-[#D4A853]"
              >
                Career Setup <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
            {!roadmap && (
              <button
                type="button"
                disabled={generating}
                onClick={handleGenerate}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#2F3238] bg-[#202226] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Generate Syllabus
              </button>
            )}
          </div>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      {phases.length > 0 && (
        <div className="rounded-2xl border border-[#23252A] bg-[#17191C] px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[220px]">
              <div className="relative flex-1 max-w-xs">
                <Search className="w-3.5 h-3.5 text-[#8E929B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search syllabus topic..."
                  className="w-full rounded-lg border border-[#26282C] bg-[#111214] pl-8 pr-3 py-1.5 text-xs text-white placeholder-[#6B7280] focus:outline-none focus:border-[#3B82F6]"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "all", label: "All" },
                  { id: "pending", label: "Pending" },
                  { id: "completed", label: "Completed" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                      statusFilter === tab.id
                        ? "bg-[#2563EB] text-white"
                        : "bg-[#111214] text-[#8E929B] border border-[#26282C] hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <select
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value)}
                className="rounded-lg border border-[#26282C] bg-[#111214] px-2.5 py-1 text-[11px] font-semibold text-[#D1D5DB] focus:outline-none focus:border-[#3B82F6]"
              >
                <option value="All">All Levels</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => expandAll(true)}
                className="text-[11px] font-medium text-[#8E929B] hover:text-white px-2.5 py-1 rounded-lg border border-[#26282C] bg-[#111214] cursor-pointer"
              >
                Expand All
              </button>
              <button
                type="button"
                onClick={() => expandAll(false)}
                className="text-[11px] font-medium text-[#8E929B] hover:text-white px-2.5 py-1 rounded-lg border border-[#26282C] bg-[#111214] cursor-pointer"
              >
                Collapse All
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TUF Exact 3-Level Nested Syllabus Tree */}
      {phases.length > 0 && (
        <div className="rounded-2xl border border-[#23252A] bg-[#141518] p-4 sm:p-5 space-y-4">
          {phases.map((phase) => {
            const phaseOpen = Boolean(expandedPhases[phase._id]);
            const phaseModules = phase.modules || [];
            const phaseTasks = tasks.filter((t) =>
              phaseModules.some((m) => String(m._id) === String(t.moduleId))
            );
            const pTotal = phaseTasks.length || phaseModules.length;
            const pDone =
              phaseTasks.length > 0
                ? phaseTasks.filter((t) => t.completed).length
                : phaseModules.filter((m) => m.status === "completed").length;
            const pPct = pTotal > 0 ? Math.round((pDone / pTotal) * 100) : 0;

            return (
              <div key={phase._id} className="space-y-2">
                {/* LEVEL 1: Phase Row */}
                <button
                  type="button"
                  onClick={() => togglePhase(phase._id)}
                  className="w-full flex items-center justify-between gap-4 py-1.5 text-left group cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {phaseOpen ? (
                      <ChevronDown className="w-4 h-4 text-[#8E929B] group-hover:text-white shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-[#8E929B] group-hover:text-white shrink-0" />
                    )}
                    <span className="text-sm sm:text-base font-semibold text-[#E5E7EB] group-hover:text-white truncate">
                      {phase.title}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="w-28 sm:w-44 h-1.5 rounded-full bg-[#26282C] overflow-hidden hidden sm:block">
                      <div
                        className="h-full rounded-full bg-[#2563EB] transition-all"
                        style={{ width: `${pPct}%` }}
                      />
                    </div>
                    <span className="font-mono-num text-xs font-medium text-[#9CA3AF] w-14 text-right">
                      {pDone} / {pTotal}
                    </span>
                  </div>
                </button>

                {/* LEVEL 2: Modules nested with vertical L-connector line */}
                {phaseOpen && (
                  <div className="ml-2 pl-4 border-l border-[#2A2D34] space-y-2.5 pt-1">
                    {phaseModules.map((mod) => {
                      const modOpen = Boolean(expandedModules[mod._id]);
                      const modTasksAll = tasks.filter(
                        (t) => String(t.moduleId) === String(mod._id)
                      );
                      const modTasks = modTasksAll.filter((t) => {
                        const matchSearch =
                          !qLower ||
                          t.title?.toLowerCase().includes(qLower) ||
                          mod.title?.toLowerCase().includes(qLower);
                        const matchFilter =
                          statusFilter === "all"
                            ? true
                            : statusFilter === "completed"
                            ? t.completed
                            : !t.completed;
                        const tDiff = t.difficulty || mod.difficulty || "Intermediate";
                        const matchDiff =
                          difficultyFilter === "All" || tDiff === difficultyFilter;
                        return matchSearch && matchFilter && matchDiff;
                      });

                      if ((qLower || statusFilter !== "all" || difficultyFilter !== "All") && modTasks.length === 0) {
                        return null;
                      }

                      const mTotal = modTasksAll.length || 1;
                      const mDone =
                        modTasksAll.length > 0
                          ? modTasksAll.filter((t) => t.completed).length
                          : mod.status === "completed"
                          ? 1
                          : 0;
                      const mPct = Math.round((mDone / mTotal) * 100);
                      const firstArticle = mod.resources?.find((r) => !r.url?.includes("youtube"));
                      const firstVideo = mod.resources?.find((r) => r.url?.includes("youtube"));

                      return (
                        <div key={mod._id} className="space-y-2">
                          {/* Module Accordion Row */}
                          <button
                            type="button"
                            onClick={() => toggleModule(mod._id)}
                            className="w-full flex items-center justify-between gap-4 py-1 text-left group cursor-pointer"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="w-5 h-5 rounded-full bg-[#202226] border border-[#2F3238] flex items-center justify-center shrink-0">
                                {modOpen ? (
                                  <ChevronDown className="w-3 h-3 text-[#D1D5DB]" />
                                ) : (
                                  <ChevronRight className="w-3 h-3 text-[#8E929B]" />
                                )}
                              </span>
                              <span className="text-xs sm:text-sm font-medium text-[#F3F4F6] group-hover:text-white truncate">
                                {mod.title}
                              </span>
                              {mod.status === "locked" && (
                                <Lock className="w-3 h-3 text-[#6B7280] shrink-0" />
                              )}
                            </div>

                            <div className="flex items-center gap-4 shrink-0">
                              <div className="w-28 sm:w-44 h-1.5 rounded-full bg-[#26282C] overflow-hidden hidden sm:block">
                                <div
                                  className="h-full rounded-full bg-[#2563EB] transition-all"
                                  style={{ width: `${mPct}%` }}
                                />
                              </div>
                              <span className="font-mono-num text-xs font-medium text-[#9CA3AF] w-14 text-right">
                                {mDone} / {mTotal}
                              </span>
                            </div>
                          </button>

                          {/* LEVEL 3: TUF Topic Rows inside Dark Rounded Table */}
                          {modOpen && (
                            <div className="ml-6 rounded-xl border border-[#23252A] bg-[#191B1F] divide-y divide-[#23252A] overflow-hidden">
                              {modTasks.length > 0 ? (
                                modTasks.map((task) => (
                                  <div
                                    key={task._id}
                                    className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-[#1F2228] transition"
                                  >
                                    <button
                                      type="button"
                                      onClick={() => handleToggleTask(task._id)}
                                      className="flex items-center gap-3 text-left min-w-0 flex-1 cursor-pointer"
                                    >
                                      <span
                                        className={`w-4 h-4 rounded-[4px] flex items-center justify-center shrink-0 transition ${
                                          task.completed
                                            ? "bg-[#16A34A] text-white"
                                            : "border border-[#3A3D45] bg-[#111214] hover:border-[#22C55E]"
                                        }`}
                                      >
                                        {task.completed && <Check className="w-3 h-3 stroke-[3]" />}
                                      </span>
                                      <span
                                        className={`text-xs sm:text-[13px] truncate ${
                                          task.completed ? "text-[#E5E7EB]" : "text-[#D1D5DB]"
                                        }`}
                                      >
                                        {task.title}
                                      </span>
                                    </button>

                                    {/* Right-Side Difficulty Tag, Platform, Solve, Study & Action Icons */}
                                    <div className="flex items-center gap-2 text-[#8E929B] shrink-0">
                                      {(() => {
                                        const diff = task.difficulty || mod.difficulty || "Intermediate";
                                        const diffCls =
                                          diff === "Beginner"
                                            ? "bg-emerald-950/60 text-emerald-400 border-emerald-800/60"
                                            : diff === "Advanced"
                                            ? "bg-rose-950/60 text-rose-400 border-rose-800/60"
                                            : "bg-amber-950/60 text-amber-300 border-amber-800/60";
                                        return (
                                          <span
                                            className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${diffCls}`}
                                          >
                                            {diff}
                                          </span>
                                        );
                                      })()}
                                      {task.platform && (
                                        <span className="hidden sm:inline-block rounded-md bg-[#202226] border border-[#2F3238] px-2 py-0.5 text-[10px] font-semibold text-[#D1D5DB]">
                                          {task.platform}
                                        </span>
                                      )}
                                      {task.practiceUrl &&
                                        (task.practiceUrl.startsWith("/") ? (
                                          <Link
                                            to={task.practiceUrl}
                                            className="inline-flex items-center gap-1 rounded-md bg-[#202226] border border-[#2F3238] px-2 py-0.5 text-[11px] font-semibold text-[#D4A853] hover:border-[#D4A853]/60 transition"
                                          >
                                            Solve <ArrowRight className="w-2.5 h-2.5" />
                                          </Link>
                                        ) : (
                                          <a
                                            href={task.practiceUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            title={`Solve on ${task.platform || "Platform"}`}
                                            className="inline-flex items-center gap-1 rounded-md bg-[#202226] border border-[#2F3238] px-2 py-0.5 text-[11px] font-semibold text-[#D4A853] hover:border-[#D4A853]/60 transition"
                                          >
                                            Solve <ExternalLink className="w-2.5 h-2.5" />
                                          </a>
                                        ))}
                                      {(task.studyUrl || firstArticle) && (
                                        <a
                                          href={task.studyUrl || firstArticle?.url}
                                          target={task.studyUrl?.startsWith("/") ? "_self" : "_blank"}
                                          rel="noreferrer"
                                          title="Read Topic / Article"
                                          className="hover:text-white transition"
                                        >
                                          <FileText className="w-3.5 h-3.5" />
                                        </a>
                                      )}
                                      {firstVideo && (
                                        <a
                                          href={firstVideo.url}
                                          target="_blank"
                                          rel="noreferrer"
                                          title="Watch Video"
                                          className="text-rose-500 hover:text-rose-400 transition"
                                        >
                                          <Youtube className="w-4 h-4" />
                                        </a>
                                      )}
                                      <Link
                                        to="/interview"
                                        title="Practice in AI Interview"
                                        className="hover:text-[#D4A853] transition"
                                      >
                                        <Code2 className="w-3.5 h-3.5" />
                                      </Link>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleModuleStatus(
                                            mod._id,
                                            mod.status === "needs_revision"
                                              ? "in_progress"
                                              : "needs_revision"
                                          )
                                        }
                                        title="Flag for Revision"
                                        className={`cursor-pointer transition ${
                                          mod.status === "needs_revision"
                                            ? "text-[#D4A853]"
                                            : "hover:text-white"
                                        }`}
                                      >
                                        <Bookmark className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                ))
                              ) : (
                                <div className="px-4 py-3 text-xs text-[#8E929B]">
                                  No tasks in this module yet.
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
