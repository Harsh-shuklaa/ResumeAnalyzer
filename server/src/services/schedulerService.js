import CareerProfile from "../models/CareerProfile.js";
import CareerRoadmap from "../models/CareerRoadmap.js";
import DailySchedule from "../models/DailySchedule.js";
import LearningModule from "../models/LearningModule.js";
import LearningTask from "../models/LearningTask.js";
import UserActivity from "../models/UserActivity.js";
import UserTopicNote from "../models/UserTopicNote.js";

const TASK_PRIORITY_RANK = {
  revision: 1,
  daily: 2,
  coding: 3,
  assignment: 4,
  assessment: 5,
  project: 6,
};

function computeStudyStreak(completedTasks) {
  const daySet = new Set(
    completedTasks
      .filter((t) => t.completedAt)
      .map((t) => new Date(t.completedAt).toISOString().slice(0, 10))
  );
  if (daySet.size === 0) return 0;

  let streak = 0;
  const now = new Date();
  // Start from today if completed today, otherwise check from yesterday
  const todayStr = now.toISOString().slice(0, 10);
  let offset = daySet.has(todayStr) ? 0 : 1;

  while (true) {
    const d = new Date(now.getTime() - offset * 86400000).toISOString().slice(0, 10);
    if (!daySet.has(d)) break;
    streak += 1;
    offset += 1;
  }
  return streak;
}

/**
 * Compute schedule feasibility and today's learning plan from real tasks & modules.
 */
export async function getTodayScheduleAndFeasibility(userId, { budgetMinutes } = {}) {
  const [profile, roadmap] = await Promise.all([
    CareerProfile.findOne({ userId }),
    CareerRoadmap.findOne({ userId, status: "active" }).sort({ createdAt: -1 }),
  ]);

  if (!roadmap) {
    return {
      hasRoadmap: false,
      todayPlan: null,
      feasibility: null,
      recovery: null,
      dueRevisions: [],
      upcomingDays: [],
      streakDays: 0,
    };
  }

  const [modules, tasks, dueNotes] = await Promise.all([
    LearningModule.find({ userId, roadmapId: roadmap._id }).sort({ sequence: 1 }),
    LearningTask.find({ userId, roadmapId: roadmap._id }).sort({ scheduledDate: 1, createdAt: 1 }),
    UserTopicNote.find({
      userId,
      $or: [
        { nextRevisionAt: { $lte: new Date() } },
        { needsRevision: true },
      ],
    })
      .sort({ nextRevisionAt: 1 })
      .limit(5)
      .lean(),
  ]);

  const moduleMap = new Map(modules.map((m) => [String(m._id), m]));
  const moduleBySlug = new Map(modules.filter((m) => m.slug).map((m) => [m.slug, m]));

  const dailyHours = profile?.learningPreferences?.dailyHours || 2;
  const targetDays =
    profile?.learningPreferences?.targetDays ||
    (profile?.learningPreferences?.targetMonths || 3) * 30;
  const effectiveBudgetMinutes =
    Number(budgetMinutes) > 0 ? Math.min(480, Math.max(20, Number(budgetMinutes))) : dailyHours * 60;

  const remainingTasks = tasks.filter((t) => !t.completed);
  const remainingMinutes = remainingTasks.reduce((sum, t) => sum + (t.estimatedMinutes || 30), 0);
  const requiredHours = Math.max(1, Math.round(remainingMinutes / 60));
  const availableHours = Math.round(dailyHours * targetDays);
  const deficitHours = Math.max(0, requiredHours - availableHours);

  const feasibility = {
    feasible: deficitHours === 0,
    requiredHours,
    availableHours,
    deficitHours,
    dailyHours,
    targetDays,
    recommendedDailyHours:
      targetDays > 0 ? Math.max(dailyHours, Math.ceil((requiredHours / targetDays) * 2) / 2) : dailyHours,
    recommendedDays: Math.max(targetDays, Math.ceil(requiredHours / Math.max(0.5, dailyHours))),
  };

  const todayStr = new Date().toISOString().slice(0, 10);

  // Auto-pack any unscheduled pending tasks across days so tomorrow's tasks stay on future dates
  const unscheduled = remainingTasks.filter((t) => !t.scheduledDate);
  if (unscheduled.length > 0) {
    const maxMinPerDay = Math.max(45, dailyHours * 60);
    let dayOffset = 0;
    let usedMin = remainingTasks
      .filter((t) => t.scheduledDate === todayStr)
      .reduce((s, t) => s + (t.estimatedMinutes || 30), 0);

    for (const t of unscheduled) {
      const dur = t.estimatedMinutes || 30;
      if (usedMin + dur > maxMinPerDay && usedMin > 0) {
        dayOffset += 1;
        usedMin = 0;
      }
      usedMin += dur;
      t.scheduledDate = new Date(Date.now() + dayOffset * 86400000).toISOString().slice(0, 10);
      await t.save();
    }
  }

  const missedTasks = remainingTasks.filter((t) => t.scheduledDate && t.scheduledDate < todayStr);
  // Strictly today + overdue tasks; never pull future days (scheduledDate > todayStr) into today
  const poolToday = remainingTasks.filter((t) => t.scheduledDate && t.scheduledDate <= todayStr);

  // Smart priority order: revision -> concept (daily) -> coding -> assignment -> assessment -> project
  const sortedPool = [...poolToday].sort((a, b) => {
    const ra = TASK_PRIORITY_RANK[a.taskType] || 99;
    const rb = TASK_PRIORITY_RANK[b.taskType] || 99;
    if (ra !== rb) return ra - rb;
    return (a.estimatedMinutes || 30) - (b.estimatedMinutes || 30);
  });

  // Fit tasks into effectiveBudgetMinutes (always include at least 1 task if pool is non-empty)
  const selectedToday = [];
  let packedMinutes = 0;
  for (const t of sortedPool) {
    const dur = t.estimatedMinutes || 30;
    if (selectedToday.length >= 6) break;
    if (selectedToday.length > 0 && packedMinutes + dur > effectiveBudgetMinutes) break;
    selectedToday.push(t);
    packedMinutes += dur;
  }

  const enrichTask = (t) => {
    const mod = t.moduleId ? moduleMap.get(String(t.moduleId)) : null;
    const targetRoute = mod?.slug
      ? `/roadmap/topics/${mod.slug}`
      : t.studyUrl || t.practiceUrl || "/roadmap";
    return {
      ...(t.toObject ? t.toObject() : t),
      moduleTitle: mod?.title || "",
      topicSlug: mod?.slug || "",
      targetRoute,
    };
  };

  const completedTasksAll = tasks.filter((t) => t.completed);
  const completedToday = completedTasksAll.filter(
    (t) => t.completedAt && new Date(t.completedAt).toISOString().slice(0, 10) === todayStr
  );

  const totalTodayCount = selectedToday.length + completedToday.length;
  const dailyProgressPct =
    totalTodayCount > 0 ? Math.round((completedToday.length / totalTodayCount) * 100) : 100;

  const currentIdx = modules.findIndex((m) => m.status === "in_progress");
  const currentModule = (currentIdx >= 0 ? modules[currentIdx] : modules[0]) || null;
  const nextModule =
    currentIdx >= 0 && currentIdx + 1 < modules.length
      ? modules[currentIdx + 1]
      : modules.find((m) => m.status === "locked") || null;

  const dueRevisions = dueNotes.map((n) => ({
    topicSlug: n.topicSlug,
    title: moduleBySlug.get(n.topicSlug)?.title || n.topicSlug.replace(/-/g, " "),
    masteryScore: n.masteryScore ?? 0,
    masteryLevel: n.masteryLevel || "Needs Revision",
    revisionStage: n.revisionStage ?? 0,
    nextRevisionAt: n.nextRevisionAt,
    estimatedMinutes: 15,
    targetRoute: `/roadmap/topics/${n.topicSlug}`,
  }));

  // 7-Day Upcoming Preview
  const upcomingDays = [];
  const todayMs = new Date(`${todayStr}T00:00:00Z`).getTime();
  for (let offset = 0; offset < 7; offset += 1) {
    const d = new Date(todayMs + offset * 86400000);
    const dateStr = d.toISOString().slice(0, 10);
    const dayLabel =
      offset === 0
        ? "Today"
        : offset === 1
        ? "Tomorrow"
        : d.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });
    const dayTasks =
      offset === 0
        ? selectedToday
        : remainingTasks.filter((t) => t.scheduledDate === dateStr);
    upcomingDays.push({
      date: dateStr,
      dayLabel,
      locked: offset > 0,
      taskCount: dayTasks.length,
      totalMinutes: dayTasks.reduce((s, t) => s + (t.estimatedMinutes || 30), 0),
      previewTitles: dayTasks.slice(0, 3).map((t) => t.title),
      tasks: dayTasks.slice(0, 4).map((t) => ({
        _id: t._id,
        title: t.title,
        taskType: t.taskType,
        estimatedMinutes: t.estimatedMinutes || 30,
      })),
    });
  }

  const streakDays = computeStudyStreak(completedTasksAll);

  const todayPlan = {
    date: todayStr,
    dailyTargetMinutes: effectiveBudgetMinutes,
    remainingMinutes: selectedToday.reduce((s, t) => s + (t.estimatedMinutes || 30), 0),
    completedTodayMinutes: completedToday.reduce((s, t) => s + (t.estimatedMinutes || 30), 0),
    dailyProgressPct,
    completedTodayCount: completedToday.length,
    pendingTasks: selectedToday.map(enrichTask),
    completedTodayTasks: completedToday.map(enrichTask),
    currentModuleTitle: currentModule?.title || roadmap.targetRole,
    nextModuleTitle: nextModule?.title || null,
  };

  // Persist/sync today's DailySchedule snapshot
  await DailySchedule.findOneAndUpdate(
    { userId, roadmapId: roadmap._id, date: todayStr },
    {
      $set: {
        dayNumber: 1,
        title: `Today's Focus: ${todayPlan.currentModuleTitle}`,
        tasks: selectedToday.map((t) => ({
          taskId: t._id,
          title: t.title,
          taskType: t.taskType,
          estimatedMinutes: t.estimatedMinutes || 30,
          completed: Boolean(t.completed),
        })),
        totalMinutes: todayPlan.remainingMinutes,
        status: selectedToday.length === 0 ? "completed" : completedToday.length > 0 ? "in_progress" : "pending",
      },
    },
    { upsert: true, new: true }
  );

  const recovery =
    missedTasks.length > 0
      ? {
          needsRecovery: true,
          missedTaskCount: missedTasks.length,
          missedMinutes: missedTasks.reduce((s, t) => s + (t.estimatedMinutes || 30), 0),
          originalDays: targetDays,
          revisedDaysIfSameHours: Math.ceil(requiredHours / Math.max(0.5, dailyHours)),
          requiredDailyHoursToKeepDeadline: Number(
            Math.min(12, Math.max(dailyHours, requiredHours / Math.max(1, targetDays))).toFixed(1)
          ),
        }
      : { needsRecovery: false, missedTaskCount: 0 };

  return {
    hasRoadmap: true,
    roadmapTargetRole: roadmap.targetRole,
    todayPlan,
    feasibility,
    recovery,
    dueRevisions,
    upcomingDays,
    streakDays,
  };
}

/**
 * Recover missed schedule without silently deleting essential topics.
 * mode: "increase_hours" | "extend_deadline"
 */
export async function applyScheduleRecovery(userId, mode, newDailyHours) {
  const [profile, roadmap] = await Promise.all([
    CareerProfile.findOne({ userId }),
    CareerRoadmap.findOne({ userId, status: "active" }).sort({ createdAt: -1 }),
  ]);
  if (!roadmap) {
    const err = new Error("No active roadmap found.");
    err.status = 400;
    throw err;
  }

  const todayStr = new Date().toISOString().slice(0, 10);
  const pending = await LearningTask.find({ userId, roadmapId: roadmap._id, completed: false }).sort({
    scheduledDate: 1,
  });

  let dailyHours = profile?.learningPreferences?.dailyHours || 2;
  let targetDays = profile?.learningPreferences?.targetDays || 90;

  if (mode === "increase_hours") {
    dailyHours = Math.min(12, Math.max(dailyHours + 0.5, Number(newDailyHours || dailyHours + 1)));
  } else {
    const totalPendingHours = Math.ceil(
      pending.reduce((s, t) => s + (t.estimatedMinutes || 30), 0) / 60
    );
    targetDays = Math.max(targetDays + 7, Math.ceil(totalPendingHours / Math.max(0.5, dailyHours)));
  }

  if (profile) {
    profile.learningPreferences = {
      ...(profile.learningPreferences?.toObject?.() || profile.learningPreferences || {}),
      dailyHours,
      targetDays,
    };
    await profile.save();
  }

  // Re-pack pending tasks starting today without dropping any task
  const maxMinPerDay = Math.max(45, dailyHours * 60);
  let dayOffset = 0;
  let usedMin = 0;

  for (const t of pending) {
    const dur = t.estimatedMinutes || 30;
    if (usedMin + dur > maxMinPerDay && usedMin > 0) {
      dayOffset += 1;
      usedMin = 0;
    }
    usedMin += dur;
    t.scheduledDate = new Date(Date.now() + dayOffset * 86400000).toISOString().slice(0, 10);
    await t.save();
  }

  await DailySchedule.updateMany(
    { userId, roadmapId: roadmap._id, date: todayStr },
    { $set: { recoveryApplied: true } }
  );

  await UserActivity.create({
    userId,
    action: "Schedule Recovered",
    details:
      mode === "increase_hours"
        ? `Adjusted daily study target to ${dailyHours}h/day`
        : `Extended timeline to ${targetDays} days while preserving all topics`,
  });

  return getTodayScheduleAndFeasibility(userId);
}
