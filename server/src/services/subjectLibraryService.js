import mongoose from "mongoose";
import Subject from "../models/subjectLibrary/Subject.js";
import CurriculumPhase from "../models/subjectLibrary/CurriculumPhase.js";
import CurriculumModule from "../models/subjectLibrary/CurriculumModule.js";
import CurriculumTopic from "../models/subjectLibrary/CurriculumTopic.js";
import Lesson from "../models/subjectLibrary/Lesson.js";
import Question from "../models/subjectLibrary/Question.js";
import LearningResource from "../models/subjectLibrary/LearningResource.js";
import CurriculumVersion from "../models/subjectLibrary/CurriculumVersion.js";
import CurriculumReview from "../models/subjectLibrary/CurriculumReview.js";

export function createHttpError(status, message) {
  const err = new Error(message);
  err.status = status;
  err.statusCode = status;
  return err;
}

export function slugify(text = "") {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function assertValidObjectId(id, label = "ID") {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw createHttpError(400, `Invalid ${label}: ${id}`);
  }
}

/**
 * Validate topic prerequisites and detect any circular dependency via DFS.
 */
export async function validateTopicPrerequisites(subjectId, currentTopicId, prerequisites = []) {
  if (!Array.isArray(prerequisites) || prerequisites.length === 0) return [];

  const seen = new Set();
  const normalized = [];

  for (const item of prerequisites) {
    const prereqId = String(item?.topicId || item);
    assertValidObjectId(prereqId, "prerequisite topicId");

    if (currentTopicId && prereqId === String(currentTopicId)) {
      throw createHttpError(400, "A topic cannot depend on itself as a prerequisite.");
    }
    if (seen.has(prereqId)) continue;
    seen.add(prereqId);

    normalized.push({
      topicId: new mongoose.Types.ObjectId(prereqId),
      type: item?.type === "optional" ? "optional" : "required",
      minCompletionPct: Number.isFinite(Number(item?.minCompletionPct))
        ? Math.min(100, Math.max(0, Number(item.minCompletionPct)))
        : 70,
      minAssessmentScore: Number.isFinite(Number(item?.minAssessmentScore))
        ? Math.min(100, Math.max(0, Number(item.minAssessmentScore)))
        : 60,
    });
  }

  // Verify all prerequisite topics exist within the same subject
  const allTopics = await CurriculumTopic.find({ subjectId, isDeleted: false })
    .select("_id title prerequisites")
    .lean();
  const topicMap = new Map(allTopics.map((t) => [String(t._id), t]));

  for (const p of normalized) {
    if (!topicMap.has(String(p.topicId))) {
      throw createHttpError(
        400,
        `Invalid prerequisite topic reference (${p.topicId}) for this subject.`
      );
    }
  }

  // Build directed graph: topic -> prerequisite topicIds, applying proposed edges for currentTopicId
  const graph = new Map();
  for (const t of allTopics) {
    const tid = String(t._id);
    graph.set(
      tid,
      (t.prerequisites || []).map((pr) => String(pr.topicId))
    );
  }
  if (currentTopicId) {
    graph.set(
      String(currentTopicId),
      normalized.map((p) => String(p.topicId))
    );
  }

  // 3-color DFS cycle detection: 0=unvisited, 1=visiting, 2=visited
  const color = new Map();
  const dfs = (nodeId, path = []) => {
    const state = color.get(nodeId) || 0;
    if (state === 1) {
      const cycleStart = path.indexOf(nodeId);
      const cycleNames = path
        .slice(cycleStart >= 0 ? cycleStart : 0)
        .concat(nodeId)
        .map((id) => topicMap.get(id)?.title || id);
      throw createHttpError(
        400,
        `Circular prerequisite dependency detected: ${cycleNames.join(" -> ")}`
      );
    }
    if (state === 2) return;

    color.set(nodeId, 1);
    const neighbors = graph.get(nodeId) || [];
    for (const nextId of neighbors) {
      dfs(nextId, [...path, nodeId]);
    }
    color.set(nodeId, 2);
  };

  for (const nodeId of graph.keys()) {
    if ((color.get(nodeId) || 0) === 0) {
      dfs(nodeId, []);
    }
  }

  return normalized;
}

export async function validateSubjectDependencies(subjectId) {
  await validateTopicPrerequisites(subjectId, null, []);
}

export async function getAdminOverviewStats() {
  const [
    totalSubjects,
    publishedSubjects,
    draftSubjects,
    underReviewSubjects,
    totalTopics,
    totalLessons,
    totalQuestions,
    pendingVerificationResources,
    brokenResources,
  ] = await Promise.all([
    Subject.countDocuments({ isDeleted: false }),
    Subject.countDocuments({ isDeleted: false, status: "Published" }),
    Subject.countDocuments({ isDeleted: false, status: "Draft" }),
    Subject.countDocuments({ isDeleted: false, status: "Under Review" }),
    CurriculumTopic.countDocuments({ isDeleted: false }),
    Lesson.countDocuments({ isDeleted: false }),
    Question.countDocuments({ isDeleted: false }),
    LearningResource.countDocuments({ isDeleted: false, verificationStatus: "Pending" }),
    LearningResource.countDocuments({ isDeleted: false, verificationStatus: "Broken" }),
  ]);

  return {
    totalSubjects,
    publishedSubjects,
    draftSubjects,
    underReviewSubjects,
    totalTopics,
    totalLessons,
    totalQuestions,
    pendingVerification: pendingVerificationResources + underReviewSubjects,
    brokenResources,
  };
}

export async function getSubjectCurriculumTree(subjectId, { includeUnpublished = false } = {}) {
  assertValidObjectId(subjectId, "subjectId");

  const subjectFilter = { _id: subjectId, isDeleted: false };
  if (!includeUnpublished) subjectFilter.status = "Published";

  const subject = await Subject.findOne(subjectFilter).lean();
  if (!subject) {
    throw createHttpError(404, "Subject not found.");
  }

  const contentFilter = { subjectId, isDeleted: false };
  if (!includeUnpublished) {
    contentFilter.status = "Published";
  }

  const [phases, modules, topics, lessons, questions, resources, versions, reviews] =
    await Promise.all([
      CurriculumPhase.find({ subjectId, isDeleted: false }).sort({ sequence: 1 }).lean(),
      CurriculumModule.find({ subjectId, isDeleted: false }).sort({ sequence: 1 }).lean(),
      CurriculumTopic.find(contentFilter).sort({ sequence: 1 }).lean(),
      Lesson.find(contentFilter).sort({ sequence: 1 }).lean(),
      Question.find(contentFilter).sort({ createdAt: 1 }).lean(),
      LearningResource.find(contentFilter).sort({ createdAt: 1 }).lean(),
      includeUnpublished
        ? CurriculumVersion.find({ subjectId }).sort({ versionNumber: -1 }).limit(10).lean()
        : Promise.resolve([]),
      includeUnpublished
        ? CurriculumReview.find({ subjectId }).sort({ createdAt: -1 }).limit(15).lean()
        : Promise.resolve([]),
    ]);

  const lessonsByTopic = new Map();
  for (const l of lessons) {
    const k = String(l.topicId);
    if (!lessonsByTopic.has(k)) lessonsByTopic.set(k, []);
    lessonsByTopic.get(k).push(l);
  }

  const questionsByTopic = new Map();
  for (const q of questions) {
    const k = String(q.topicId);
    if (!questionsByTopic.has(k)) questionsByTopic.set(k, []);
    questionsByTopic.get(k).push(q);
  }

  const resourcesByTopic = new Map();
  for (const r of resources) {
    const k = String(r.topicId);
    if (!resourcesByTopic.has(k)) resourcesByTopic.set(k, []);
    resourcesByTopic.get(k).push(r);
  }

  const topicsByModule = new Map();
  for (const t of topics) {
    const k = String(t.moduleId);
    if (!topicsByModule.has(k)) topicsByModule.set(k, []);
    const tid = String(t._id);
    topicsByModule.get(k).push({
      ...t,
      lessons: lessonsByTopic.get(tid) || [],
      questions: questionsByTopic.get(tid) || [],
      resources: resourcesByTopic.get(tid) || [],
    });
  }

  const modulesByPhase = new Map();
  for (const m of modules) {
    const k = String(m.phaseId);
    if (!modulesByPhase.has(k)) modulesByPhase.set(k, []);
    modulesByPhase.get(k).push({
      ...m,
      topics: topicsByModule.get(String(m._id)) || [],
    });
  }

  const tree = phases.map((p) => ({
    ...p,
    modules: modulesByPhase.get(String(p._id)) || [],
  }));

  return {
    subject,
    phases: tree,
    stats: {
      phasesCount: phases.length,
      modulesCount: modules.length,
      topicsCount: topics.length,
      lessonsCount: lessons.length,
      questionsCount: questions.length,
      resourcesCount: resources.length,
    },
    versions,
    reviews,
  };
}

export async function transitionSubjectStatus(subjectId, action, userId, notes = "") {
  assertValidObjectId(subjectId, "subjectId");
  const subject = await Subject.findOne({ _id: subjectId, isDeleted: false });
  if (!subject) throw createHttpError(404, "Subject not found.");

  let nextStatus = subject.status;
  if (action === "SubmitReview") {
    nextStatus = "Under Review";
  } else if (action === "Verify") {
    await validateSubjectDependencies(subjectId);
    nextStatus = "Verified";
  } else if (action === "Publish") {
    await validateSubjectDependencies(subjectId);
    nextStatus = "Published";
    subject.currentVersion = (subject.currentVersion || 0) + 1;

    // Auto-publish child items that are Verified or Draft so published subject is usable
    await Promise.all([
      CurriculumPhase.updateMany({ subjectId, isDeleted: false }, { $set: { status: "Published" } }),
      CurriculumModule.updateMany({ subjectId, isDeleted: false }, { $set: { status: "Published" } }),
      CurriculumTopic.updateMany({ subjectId, isDeleted: false }, { $set: { status: "Published" } }),
      Lesson.updateMany({ subjectId, isDeleted: false }, { $set: { status: "Published" } }),
      Question.updateMany({ subjectId, isDeleted: false }, { $set: { status: "Published" } }),
      LearningResource.updateMany({ subjectId, isDeleted: false }, { $set: { status: "Published" } }),
    ]);

    const snapshot = await getSubjectCurriculumTree(subjectId, { includeUnpublished: true });
    await CurriculumVersion.create({
      subjectId,
      versionNumber: subject.currentVersion,
      releaseNotes: notes || `Published v${subject.currentVersion}`,
      snapshot: {
        phases: snapshot.phases,
        stats: snapshot.stats,
      },
      publishedBy: userId,
      publishedAt: new Date(),
    });
  } else if (action === "Archive") {
    nextStatus = "Archived";
  }

  subject.status = nextStatus;
  subject.updatedBy = userId;
  await subject.save();

  await CurriculumReview.create({
    subjectId,
    targetType: "Subject",
    targetId: subject._id,
    action,
    notes,
    reviewedBy: userId,
  });

  return subject;
}

/**
 * Generate a structured Draft Lesson (and sample MCQ) for Admin review.
 * Never auto-publishes and never invents external URLs.
 */
export async function generateAiLessonDraft({
  subjectName = "Programming",
  primaryLanguage = "Java",
  topicTitle = "Core Concept",
  difficulty = "Intermediate",
}) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    try {
      const prompt = `You are a Senior CS Educator. Generate a structured JSON draft lesson for:
Subject: ${subjectName}
Primary Language: ${primaryLanguage}
Topic: ${topicTitle}
Difficulty: ${difficulty}

Return ONLY valid JSON with keys:
- title (string)
- shortDescription (string)
- detailedTheory (string, clear beginner-to-interview explanation)
- dryRun (string, step-by-step execution trace)
- codeExample (string, clean ${primaryLanguage} code)
- commonMistakes (array of 3 strings)
Do NOT include any URLs.`;

      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json", temperature: 0.3 },
          }),
        }
      );

      if (resp.ok) {
        const json = await resp.json();
        const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          const parsed = JSON.parse(text);
          return { source: "gemini-draft", draft: parsed };
        }
      }
    } catch {
      // Fallback to deterministic structured draft below
    }
  }

  return {
    source: "structured-draft",
    draft: {
      title: `${topicTitle} — Core Principles & Implementation`,
      shortDescription: `Step-by-step ${difficulty.toLowerCase()} lesson on ${topicTitle} in ${primaryLanguage}.`,
      detailedTheory: `1. What it is: ${topicTitle} is a core building block in ${subjectName} (${primaryLanguage}).\n2. Why it matters: It improves code clarity, correctness, and runtime efficiency.\n3. How it works: Break the problem into clear state transitions, validate inputs first, and choose the right data representation.`,
      dryRun: `Step 1: Initialize sample input.\nStep 2: Trace the primary operation of ${topicTitle} line by line.\nStep 3: Verify boundary conditions (empty input, single element, max bounds) and confirm final output.`,
      codeExample: `// ${primaryLanguage} example for ${topicTitle}\n// Review and customize before publishing`,
      commonMistakes: [
        `Skipping null/empty or boundary checks when implementing ${topicTitle}.`,
        `Confusing time and space complexity trade-offs under large inputs.`,
        `Mutating shared state unintentionally instead of keeping functions predictable.`,
      ],
    },
  };
}
