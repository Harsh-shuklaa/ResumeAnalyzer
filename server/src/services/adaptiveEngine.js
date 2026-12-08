import LearningActivity from "../models/LearningActivity.js";
import UserTopicNote from "../models/UserTopicNote.js";
import { slugifyTopic } from "./curriculumService.js";

/**
 * Deterministic rule-based Adaptive Learning & Analytics Engine.
 * Computes recommendations, revision schedules, and activity-backed metrics
 * without arbitrary or hardcoded scores.
 */
export async function computeAdaptiveAnalytics({
  userId,
  roadmap,
  phases = [],
  modules = [],
  tasks = [],
  skills = [],
}) {
  const sevenDaysAgo = new Date(Date.now() - 7 * 86400000);

  const [notes, recentActivities] = await Promise.all([
    UserTopicNote.find({ userId }),
    LearningActivity.find({ userId, createdAt: { $gte: sevenDaysAgo } }).sort({ createdAt: -1 }),
  ]);

  const now = new Date();
  const noteBySlug = new Map(notes.map((n) => [n.topicSlug, n]));

  // Revision queue: topics flagged for revision, scored < 70%, or past nextRevisionAt
  const revisionQueue = [];
  for (const mod of modules) {
    const slug = slugifyTopic(mod.title);
    const note = noteBySlug.get(slug);
    const dueByDate = note?.nextRevisionAt && new Date(note.nextRevisionAt) <= now;
    const lowScore = typeof note?.lastTopicScore === "number" && note.lastTopicScore < 70;
    if (mod.status === "needs_revision" || note?.needsRevision || dueByDate || lowScore) {
      revisionQueue.push({
        moduleId: mod._id,
        slug,
        title: mod.title,
        reason: lowScore
          ? `Last topic quiz score was ${note.lastTopicScore}% (< 70%)`
          : dueByDate
          ? "Scheduled revision is due today"
          : "Flagged for revision",
        lastScore: note?.lastTopicScore ?? null,
        prerequisites: mod.prerequisites || [],
      });
    }
  }

  // Adaptive recommendations
  const recommendations = [];
  if (revisionQueue.length > 0) {
    const topRev = revisionQueue[0];
    recommendations.push({
      id: `rev-${topRev.slug}`,
      type: "revision",
      priority: "high",
      title: `Revise ${topRev.title}`,
      reason: topRev.reason,
      actionUrl: `/roadmap/topic/${topRev.slug}`,
    });
    if (topRev.prerequisites?.length > 0) {
      const prereqSlug = slugifyTopic(topRev.prerequisites[0]);
      recommendations.push({
        id: `prereq-${prereqSlug}`,
        type: "prerequisite",
        priority: "medium",
        title: `Review Prerequisite: ${topRev.prerequisites[0]}`,
        reason: `Strengthens foundation before retrying ${topRev.title}.`,
        actionUrl: `/roadmap/topic/${prereqSlug}`,
      });
    }
  }

  const nextActiveMod = modules.find(
    (m) => m.status === "in_progress" || m.status === "available"
  );
  if (nextActiveMod) {
    const slug = slugifyTopic(nextActiveMod.title);
    recommendations.push({
      id: `next-${slug}`,
      type: "next_topic",
      priority: "medium",
      title: `Continue: ${nextActiveMod.title}`,
      reason: nextActiveMod.whyItMatters || "Next unlocked module in your roadmap.",
      actionUrl: `/roadmap/topic/${slug}`,
    });
  }

  // Real activity metrics
  const weeklyMinutes = recentActivities.reduce((sum, a) => sum + (a.durationMinutes || 0), 0);
  const scoredNotes = notes.filter((n) => typeof n.lastTopicScore === "number");
  const avgTopicScore = scoredNotes.length
    ? Math.round(scoredNotes.reduce((s, n) => s + n.lastTopicScore, 0) / scoredNotes.length)
    : null;

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const completedModules = modules.filter((m) => m.status === "completed").length;

  const strongestSkills = skills
    .filter((s) => s.currentLevel === "Intermediate" || s.currentLevel === "Advanced" || (s.assessmentScore ?? 0) >= 75)
    .slice(0, 5)
    .map((s) => s.skillName);

  const weakestSkills = skills
    .filter((s) => s.needsRevision || (typeof s.assessmentScore === "number" && s.assessmentScore < 60))
    .slice(0, 5)
    .map((s) => s.skillName);

  const upcomingMilestones = phases
    .filter((p) => p.status !== "completed")
    .slice(0, 2)
    .map((p) => ({
      title: p.title,
      progress: p.progress || 0,
      estimatedDuration: p.estimatedDuration,
    }));

  return {
    revisionQueue,
    recommendations: recommendations.slice(0, 4),
    analytics: {
      overallCompletionPct: roadmap?.overallProgress ?? 0,
      completedModules,
      totalModules: modules.length,
      completedTasks,
      totalTasks,
      revisionDueCount: revisionQueue.length,
      avgTopicScore,
      weeklyMinutes,
      weeklyActivitiesCount: recentActivities.length,
      strongestSkills,
      weakestSkills,
      upcomingMilestones,
    },
  };
}
