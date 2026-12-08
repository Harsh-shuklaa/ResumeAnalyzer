import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  AlertTriangle,
  RefreshCw,
  Flame,
  Play,
  Pause,
  RotateCcw,
  BookOpen,
  ArrowRight,
  Timer,
  Lock,
} from "lucide-react";
import {
  completeTopicRevision,
  fetchTodayLearning,
  recoverLearningSchedule,
  toggleRoadmapTask,
} from "../services/api";

const DAILY_MODES = [
  { id: "short", label: "Short Day (45m)", minutes: 45 },
  { id: "normal", label: "Normal Day", minutes: null },
  { id: "boost", label: "Weekend Boost (4h)", minutes: 240 },
];

const TASK_LABEL_MAP = {
  revision: "Revision",
  daily: "Concept",
  coding: "Coding",
  assignment: "Practice",
  assessment: "Quiz",
  project: "Project",
};

function formatSeconds(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function DailyPlanPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recovering, setRecovering] = useState(false);
  const [error, setError] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [aiCoachMsg, setAiCoachMsg] = useState("");
  const [dailyMode, setDailyMode] = useState("normal");

  // Built-in 25-min Pomodoro Focus Timer state
  const [activeTimerTask, setActiveTimerTask] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  const loadToday = (budgetMinutes) => {
    setLoading(true);
    setError("");
    fetchTodayLearning(budgetMinutes)
      .then((res) => setData(res))
      .catch((err) => setError(err?.response?.data?.message || err.message || "Failed to load daily plan."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const selected = DAILY_MODES.find((m) => m.id === dailyMode);
    loadToday(selected?.minutes || undefined);
  }, [dailyMode]);

  useEffect(() => {
    if (!timerRunning) return undefined;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  const startFocusTimer = (task) => {
    setActiveTimerTask(task);
    setSecondsLeft(25 * 60);
    setTimerRunning(true);
  };

  const handleToggle = async (taskId, taskTitle, isCompleting = true) => {
    try {
      await toggleRoadmapTask(taskId);
      if (activeTimerTask?._id === taskId) {
        setTimerRunning(false);
        setActiveTimerTask(null);
      }
      if (isCompleting) {
        const pendingList = data?.todayPlan?.pendingTasks || [];
        const currentIdx = pendingList.findIndex((item) => item._id === taskId);
        const nextTask = currentIdx >= 0 ? pendingList[currentIdx + 1] : null;
        setAiCoachMsg(
          nextTask
            ? `Completed "${taskTitle}". Next step unlocked: "${nextTask.title}".`
            : `Completed "${taskTitle}". Today's plan is finished — tomorrow's tasks remain locked until tomorrow.`
        );
      } else {
        setAiCoachMsg("");
      }
      const selected = DAILY_MODES.find((m) => m.id === dailyMode);
      loadToday(selected?.minutes || undefined);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Failed to update task.");
    }
  };

  const handleMarkRevised = async (slug) => {
    try {
      await completeTopicRevision(slug, true);
      setStatusMsg(`Revision recorded for "${slug.replace(/-/g, " ")}". Next review scheduled.`);
      const selected = DAILY_MODES.find((m) => m.id === dailyMode);
      loadToday(selected?.minutes || undefined);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Failed to record revision.");
    }
  };

  const handleRecover = async (mode) => {
    setRecovering(true);
    setStatusMsg("");
    try {
      const res = await recoverLearningSchedule(mode);
      setData(res);
      setStatusMsg(
        mode === "increase_hours"
          ? "Schedule recovered by increasing daily study hours."
          : "Schedule recovered by extending deadline while preserving all topics."
      );
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Could not recover schedule.");
    } finally {
      setRecovering(false);
    }
  };

  if (loading) {
    return <div className="h-64 rounded-2xl bg-[#17191C] border border-[#23252A] animate-pulse" />;
  }

  if (!data?.hasRoadmap) {
    return (
      <div className="rounded-2xl border border-[#23252A] bg-[#17191C] p-8 text-center space-y-3">
        <Calendar className="w-9 h-9 text-[#D4A853] mx-auto" />
        <h1 className="text-lg font-bold text-white">No Active Roadmap Schedule Yet</h1>
        <Link
          to="/roadmap"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white"
        >
          Go to Career Roadmap
        </Link>
      </div>
    );
  }

  const {
    todayPlan,
    feasibility,
    recovery,
    dueRevisions = [],
    upcomingDays = [],
    streakDays = 0,
  } = data;

  const futurePreviewDays = upcomingDays.slice(1, 3).filter((d) => d.tasks?.length > 0);

  return (
    <div className="space-y-6 text-[#F3F4F6]">
      {/* Header + Streak + Daily Progress */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to="/roadmap" className="inline-flex items-center gap-1 text-xs text-[#8E929B] hover:text-white">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Career Sheet
          </Link>
          <h1 className="text-2xl font-bold text-white mt-1">Daily Learning Plan</h1>
          <p className="text-xs text-[#8E929B]">
            {todayPlan.date} • Focus: <span className="text-[#E5E7EB] font-medium">{todayPlan.currentModuleTitle}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl border border-[#23252A] bg-[#17191C] px-3.5 py-2 flex items-center gap-2">
            <Flame className="w-4 h-4 text-[#D4A853]" />
            <div>
              <p className="text-[10px] text-[#8E929B] uppercase tracking-wide">Study Streak</p>
              <p className="font-mono-num text-sm font-bold text-white">
                {streakDays} {streakDays === 1 ? "Day" : "Days"}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#23252A] bg-[#17191C] px-4 py-2 text-right">
            <p className="text-[11px] text-[#8E929B]">Daily Progress</p>
            <p className="font-mono-num text-xl font-extrabold text-white">
              {todayPlan.dailyProgressPct}%
            </p>
          </div>
        </div>
      </div>

      {/* Flexible Daily Mode Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#23252A] bg-[#17191C] px-4 py-3">
        <div className="text-xs text-[#9CA3AF]">
          <span className="font-semibold text-white">Today&apos;s Time Budget:</span>{" "}
          {todayPlan.dailyTargetMinutes} min
        </div>
        <div className="inline-flex rounded-xl border border-[#26282C] bg-[#111214] p-1 gap-1">
          {DAILY_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setDailyMode(m.id)}
              className={`rounded-lg px-3 py-1 text-xs font-semibold cursor-pointer transition ${
                dailyMode === m.id
                  ? "bg-[#26282C] text-white border border-[#3A3E46]"
                  : "text-[#9CA3AF] hover:text-white"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Active Pomodoro Focus Timer Bar */}
      {activeTimerTask && (
        <div className="rounded-2xl border border-[#2F3238] bg-[#17191C] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Timer className="w-5 h-5 text-[#D4A853] shrink-0" />
            <div>
              <p className="text-xs font-bold text-white">
                Focus Session: {activeTimerTask.title}
              </p>
              <p className="text-[11px] text-[#9CA3AF]">
                {secondsLeft === 0
                  ? "Session complete! Mark this task as done below."
                  : "Stay focused until the timer finishes."}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="font-mono-num text-lg font-extrabold text-white bg-[#111214] border border-[#26282C] rounded-lg px-3 py-1">
              {formatSeconds(secondsLeft)}
            </span>
            <button
              type="button"
              onClick={() => setTimerRunning((r) => !r)}
              className="inline-flex items-center gap-1 rounded-lg bg-[#26282C] hover:bg-[#32353B] border border-[#3A3E46] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
            >
              {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {timerRunning ? "Pause" : "Resume"}
            </button>
            <button
              type="button"
              onClick={() => {
                setTimerRunning(false);
                setSecondsLeft(25 * 60);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-[#26282C] bg-[#111214] px-2.5 py-1.5 text-xs text-[#D1D5DB] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {statusMsg && (
        <div className="rounded-xl border border-[#2F3238] bg-[#17191C] px-4 py-2.5 text-xs text-[#D1D5DB]">
          {statusMsg}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-rose-800/60 bg-[#17191C] px-4 py-3 text-xs text-rose-300">
          {error}
        </div>
      )}

      {/* 7-Day Upcoming Preview Strip */}
      {upcomingDays.length > 0 && (
        <div className="rounded-2xl border border-[#23252A] bg-[#17191C] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#9CA3AF]">
              7-Day Schedule
            </h2>
            <span className="text-[11px] text-[#8E929B]">Upcoming days unlock on their scheduled date</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
            {upcomingDays.map((d, idx) => {
              const isFutureLocked = idx > 0;
              return (
                <div
                  key={d.date}
                  className={`rounded-xl border p-2.5 space-y-1 ${
                    idx === 0
                      ? "border-[#3F4451] bg-[#1E2025]"
                      : "border-[#23252A] bg-[#111214]"
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold flex items-center gap-1 text-white">
                      {isFutureLocked && <Lock className="w-3 h-3 text-[#8E929B]" />}
                      {d.dayLabel}
                    </span>
                    <span className="text-[#8E929B]">{d.totalMinutes}m</span>
                  </div>
                  <p className="text-[11px] text-[#9CA3AF]">
                    {d.taskCount} {d.taskCount === 1 ? "task" : "tasks"}
                  </p>
                  {d.previewTitles?.[0] && (
                    <p className="text-[10px] text-[#8E929B] truncate">{d.previewTitles[0]}</p>
                  )}
                  {isFutureLocked && (
                    <p className="text-[9px] text-[#6B7280] font-medium">
                      Locked • {d.date}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Feasibility Check Banner */}
      {feasibility && (
        <div className="rounded-2xl border border-[#23252A] bg-[#17191C] p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div>
            <p className="font-bold text-white">
              Schedule Feasibility: {feasibility.feasible ? "On Track" : "Workload Exceeds Capacity"}
            </p>
            <p className="text-[#9CA3AF] mt-0.5">
              Required: <strong>{feasibility.requiredHours}h</strong> • Available:{" "}
              <strong>{feasibility.availableHours}h</strong> ({feasibility.dailyHours}h/day ×{" "}
              {feasibility.targetDays} days)
              {!feasibility.feasible &&
                ` • Recommend ${feasibility.recommendedDailyHours}h/day or ${feasibility.recommendedDays} days`}
            </p>
          </div>
          {!feasibility.feasible && (
            <div className="flex gap-2">
              <button
                type="button"
                disabled={recovering}
                onClick={() => handleRecover("increase_hours")}
                className="rounded-lg bg-[#26282C] hover:bg-[#32353B] border border-[#3A3E46] px-3 py-1.5 font-semibold text-white cursor-pointer"
              >
                Increase Daily Hours
              </button>
              <button
                type="button"
                disabled={recovering}
                onClick={() => handleRecover("extend_deadline")}
                className="rounded-lg border border-[#2F3238] bg-[#111214] px-3 py-1.5 font-semibold text-[#D4A853] cursor-pointer"
              >
                Extend Deadline
              </button>
            </div>
          )}
        </div>
      )}

      {/* Missed Tasks Schedule Recovery */}
      {recovery?.needsRecovery && (
        <div className="rounded-2xl border border-[#2F3238] bg-[#17191C] p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-[#D4A853] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-white">
                {recovery.missedTaskCount} overdue task(s) detected (~{Math.round(recovery.missedMinutes / 60)}h)
              </p>
              <p className="text-[#9CA3AF] mt-0.5">
                Keep deadline ({recovery.requiredDailyHoursToKeepDeadline}h/day) or extend to{" "}
                {recovery.revisedDaysIfSameHours} days without skipping essential topics.
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={recovering}
              onClick={() => handleRecover("increase_hours")}
              className="inline-flex items-center gap-1 rounded-lg bg-[#26282C] hover:bg-[#32353B] border border-[#3A3E46] px-3 py-1.5 font-semibold text-white cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" /> Keep Deadline
            </button>
            <button
              type="button"
              disabled={recovering}
              onClick={() => handleRecover("extend_deadline")}
              className="rounded-lg border border-[#2F3238] bg-[#111214] px-3 py-1.5 font-semibold text-[#D1D5DB] cursor-pointer"
            >
              Extend Deadline
            </button>
          </div>
        </div>
      )}

      {/* Spaced Repetition: Due Revisions */}
      {dueRevisions.length > 0 && (
        <div className="rounded-2xl border border-[#23252A] bg-[#17191C] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">Due for Revision Today</h2>
            <span className="text-[11px] text-[#8E929B]">Spaced Repetition</span>
          </div>
          <div className="divide-y divide-[#23252A]">
            {dueRevisions.map((rev) => (
              <div key={rev.topicSlug} className="py-2.5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs sm:text-sm font-semibold text-white capitalize">{rev.title}</p>
                  <p className="text-[11px] text-[#9CA3AF]">
                    Mastery: {rev.masteryScore}% ({rev.masteryLevel}) • Stage {rev.revisionStage}/5 • ~{rev.estimatedMinutes} min
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    to={rev.targetRoute}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#2F3238] bg-[#111214] px-3 py-1.5 text-xs font-semibold text-[#D1D5DB] hover:text-white"
                  >
                    <BookOpen className="w-3.5 h-3.5" /> Revise
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleMarkRevised(rev.topicSlug)}
                    className="rounded-lg bg-[#26282C] hover:bg-[#32353B] border border-[#3A3E46] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    Mark Revised
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Today's Sequential Tasks */}
      <div className="rounded-2xl border border-[#23252A] bg-[#17191C] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-white">Today&apos;s Guided Sequence</h2>
            <p className="text-[11px] text-[#8E929B]">
              Complete your current step to unlock the next one. Future days stay locked until their scheduled date.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs text-[#8E929B]">
            <Clock className="w-3.5 h-3.5" /> ~{todayPlan.remainingMinutes} min remaining
          </span>
        </div>

        {aiCoachMsg && (
          <div className="rounded-xl border border-[#2F3238] bg-[#111214] px-4 py-2.5 text-xs text-[#D1D5DB]">
            {aiCoachMsg}
          </div>
        )}

        {/* Completed Today (Inline with Strike-through) */}
        {todayPlan.completedTodayTasks?.length > 0 && (
          <div className="space-y-2">
            {todayPlan.completedTodayTasks.map((t) => (
              <div
                key={t._id}
                className="rounded-xl border border-[#23252A] bg-[#111214] px-4 py-2.5 flex items-center justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => handleToggle(t._id, t.title, false)}
                  className="flex items-center gap-3 text-left cursor-pointer"
                  title="Click to undo completion"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#9CA3AF] shrink-0" />
                  <span className="text-xs sm:text-sm line-through text-[#6B7280]">{t.title}</span>
                </button>
                <span className="text-[10px] font-semibold uppercase tracking-wide text-[#8E929B]">
                  Done
                </span>
              </div>
            ))}
          </div>
        )}

        {todayPlan.pendingTasks?.length > 0 ? (
          <div className="space-y-2.5">
            {todayPlan.pendingTasks.map((t, idx) => {
              const isCurrent = idx === 0;
              const isLockedTask = idx > 0;
              const typeLabel = TASK_LABEL_MAP[t.taskType] || t.taskType || "Task";
              const destRoute = t.targetRoute || t.practiceUrl || "/roadmap";
              const isExternal = destRoute.startsWith("http");

              return (
                <div
                  key={t._id}
                  className={`relative rounded-xl border p-4 transition-all ${
                    isCurrent
                      ? "border-[#3F4451] bg-[#1E2025]"
                      : "border-[#23252A] bg-[#111214]"
                  }`}
                >
                  <div
                    className={`flex flex-wrap items-center justify-between gap-3 ${
                      isLockedTask ? "blur-[2.5px] opacity-45 select-none pointer-events-none" : ""
                    }`}
                  >
                    <button
                      type="button"
                      disabled={isLockedTask}
                      onClick={() => handleToggle(t._id, t.title, true)}
                      className="flex items-center gap-3 text-left cursor-pointer group flex-1 min-w-[220px]"
                    >
                      <Circle className="w-4 h-4 text-[#8E929B] group-hover:text-white shrink-0" />
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          {isCurrent && (
                            <span className="rounded-md border border-[#3F4451] bg-[#111214] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#D4A853]">
                              Current Step
                            </span>
                          )}
                          <p className="text-xs sm:text-sm font-semibold text-white">{t.title}</p>
                          <span className="rounded-md border border-[#2F3238] bg-[#111214] px-2 py-0.5 text-[10px] font-semibold text-[#9CA3AF]">
                            {typeLabel}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#8E929B]">
                          {t.moduleTitle ? `${t.moduleTitle} • ` : ""}~{t.estimatedMinutes} min
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isLockedTask}
                        onClick={() => startFocusTimer(t)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#2F3238] bg-[#111214] px-2.5 py-1.5 text-[11px] font-semibold text-[#D1D5DB] hover:text-white cursor-pointer"
                      >
                        <Timer className="w-3.5 h-3.5 text-[#8E929B]" /> 25m Focus
                      </button>

                      {isExternal ? (
                        <a
                          href={destRoute}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                        >
                          Solve ↗
                        </a>
                      ) : (
                        <Link
                          to={destRoute}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                        >
                          Start <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      )}

                      <button
                        type="button"
                        disabled={isLockedTask}
                        onClick={() => handleToggle(t._id, t.title, true)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#2F3238] bg-[#111214] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#26282C] cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#9CA3AF]" /> Mark Done
                      </button>
                    </div>
                  </div>

                  {isLockedTask && (
                    <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-[#0D0E11]/40">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2F3238] bg-[#17191C] px-3 py-1 text-[11px] font-semibold text-[#D1D5DB]">
                        <Lock className="w-3 h-3 text-[#8E929B]" />
                        Step {idx + 1} Locked — Complete current step first
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-[#2F3238] bg-[#111214] p-5 text-center space-y-1.5">
            <div className="flex items-center justify-center gap-2 text-sm font-bold text-white">
              <CheckCircle2 className="w-5 h-5 text-[#D4A853]" /> Today&apos;s plan is 100% complete!
            </div>
            <p className="text-xs text-[#9CA3AF]">
              You completed {todayPlan.completedTodayCount} task(s) (~{todayPlan.completedTodayMinutes || 0} min) today.
              Tomorrow&apos;s questions are visible below and will unlock automatically tomorrow.
              {todayPlan.nextModuleTitle ? ` Up next: ${todayPlan.nextModuleTitle}.` : ""}
            </p>
          </div>
        )}
      </div>

      {/* Tomorrow & Day After Preview (Visible but Locked) */}
      {futurePreviewDays.length > 0 && (
        <div className="rounded-2xl border border-[#23252A] bg-[#17191C] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#8E929B]" /> Upcoming Locked Tasks
              </h2>
              <p className="text-[11px] text-[#8E929B]">
                You can preview tomorrow&apos;s and day-after-tomorrow&apos;s questions, but they cannot be opened or marked done early.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {futurePreviewDays.map((day) => (
              <div key={day.date} className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#D1D5DB]">
                    {day.dayLabel} ({day.date})
                  </span>
                  <span className="text-[11px] text-[#8E929B]">
                    Locked until {day.date}
                  </span>
                </div>
                <div className="divide-y divide-[#23252A] rounded-xl border border-[#23252A] bg-[#111214]">
                  {day.tasks.map((ft) => (
                    <div
                      key={ft._id}
                      className="px-4 py-2.5 flex items-center justify-between gap-3 opacity-75"
                    >
                      <div className="flex items-center gap-3">
                        <Lock className="w-3.5 h-3.5 text-[#6B7280] shrink-0" />
                        <div>
                          <p className="text-xs font-medium text-[#D1D5DB]">{ft.title}</p>
                          <p className="text-[11px] text-[#6B7280]">
                            {TASK_LABEL_MAP[ft.taskType] || ft.taskType} • ~{ft.estimatedMinutes} min
                          </p>
                        </div>
                      </div>
                      <span className="rounded-md border border-[#26282C] bg-[#17191C] px-2.5 py-1 text-[10px] font-semibold text-[#6B7280]">
                        Locked
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
