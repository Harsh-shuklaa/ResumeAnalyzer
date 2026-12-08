import LearningModule from "../models/LearningModule.js";
import LearningTask from "../models/LearningTask.js";
import UserActivity from "../models/UserActivity.js";
import UserTopicNote from "../models/UserTopicNote.js";
import { slugifyTopic } from "./curriculumService.js";

const SPACED_INTERVALS_DAYS = [1, 3, 7, 14, 30];

export function getMasteryLevel(score) {
  if (score >= 90) return "Advanced";
  if (score >= 80) return "Strong";
  if (score >= 60) return "Intermediate";
  if (score >= 40) return "Developing";
  return "Beginner";
}

/**
 * Weighted Topic Mastery:
 * - Theory completion: 15%
 * - Practice problems: 35%
 * - Assessment: 30%
 * - Revision: 10%
 * - Practical application: 10%
 */
export async function computeAndSaveTopicMastery(userId, slug) {
  const cleanSlug = slugifyTopic(slug);
  const [modules, note] = await Promise.all([
    LearningModule.find({ userId }).sort({ createdAt: -1 }),
    UserTopicNote.findOne({ userId, topicSlug: cleanSlug }),
  ]);

  const mod = modules.find((m) => slugifyTopic(m.title) === cleanSlug);
  const modTasks = mod ? await LearningTask.find({ userId, moduleId: mod._id }) : [];

  const totalTasks = modTasks.length;
  const doneTasks = modTasks.filter((t) => t.completed).length;
  const practicePct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : mod?.status === "completed" ? 100 : 0;

  const theoryPct = mod?.status === "completed" ? 100 : mod?.status === "in_progress" || doneTasks > 0 ? 60 : 20;
  const assessmentPct = typeof note?.lastTopicScore === "number" ? note.lastTopicScore : 0;
  const revisionPct = note?.revisionStage > 0 ? Math.min(100, note.revisionStage * 25) : note?.needsRevision ? 20 : 60;
  const practicalPct = mod?.isProjectModule ? practicePct : practicePct >= 50 ? 80 : practicePct;

  const masteryScore = Math.round(
    theoryPct * 0.15 +
      practicePct * 0.35 +
      assessmentPct * 0.30 +
      revisionPct * 0.10 +
      practicalPct * 0.10
  );
  const masteryLevel = getMasteryLevel(masteryScore);

  const updatedNote = await UserTopicNote.findOneAndUpdate(
    { userId, topicSlug: cleanSlug },
    { $set: { masteryScore, masteryLevel }, $setOnInsert: { userId, topicSlug: cleanSlug } },
    { new: true, upsert: true }
  );

  return {
    masteryScore,
    masteryLevel,
    breakdown: { theoryPct, practicePct, assessmentPct, revisionPct, practicalPct },
    userNote: updatedNote,
  };
}

/**
 * Complete a spaced-repetition revision and schedule the next 1/3/7/14/30-day interval.
 */
export async function completeSpacedRevision(userId, slug, performanceOk = true) {
  const cleanSlug = slugifyTopic(slug);
  const existing = await UserTopicNote.findOne({ userId, topicSlug: cleanSlug });
  const prevStage = existing?.revisionStage || 0;
  const nextStage = performanceOk ? Math.min(5, prevStage + 1) : Math.max(0, prevStage - 1);
  const daysUntilNext =
    SPACED_INTERVALS_DAYS[Math.min(SPACED_INTERVALS_DAYS.length - 1, Math.max(0, nextStage - 1))] || 1;

  const nextRevisionAt =
    nextStage >= 5 ? null : new Date(Date.now() + daysUntilNext * 86400000);

  await UserTopicNote.findOneAndUpdate(
    { userId, topicSlug: cleanSlug },
    {
      $set: {
        revisionStage: nextStage,
        needsRevision: !performanceOk,
        lastReviewedAt: new Date(),
        nextRevisionAt,
      },
      $setOnInsert: { userId, topicSlug: cleanSlug },
    },
    { new: true, upsert: true }
  );

  await UserActivity.create({
    userId,
    action: "Spaced Revision Completed",
    details: `${cleanSlug} advanced to stage ${nextStage}/5 (next in ${daysUntilNext}d)`,
  });

  return computeAndSaveTopicMastery(userId, cleanSlug);
}
