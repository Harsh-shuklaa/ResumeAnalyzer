import CareerProfile from "../models/CareerProfile.js";
import CareerRoadmap from "../models/CareerRoadmap.js";
import RoadmapPhase from "../models/RoadmapPhase.js";
import LearningModule from "../models/LearningModule.js";
import LearningTask from "../models/LearningTask.js";
import LearningProgress from "../models/LearningProgress.js";
import LearningActivity from "../models/LearningActivity.js";
import AssessmentResult from "../models/AssessmentResult.js";
import Skill from "../models/Skill.js";
import Resume from "../models/Resume.js";
import SkillProfile from "../models/SkillProfile.js";
import User from "../models/User.js";
import UserActivity from "../models/UserActivity.js";
import { generatePersonalizedRoadmap } from "../services/roadmapEngine.js";
import {
  getTopicDetailForUser,
  saveUserTopicNote,
  submitTopicAssessment,
} from "../services/curriculumService.js";
import { computeAdaptiveAnalytics } from "../services/adaptiveEngine.js";
import { applyJdModulesToRoadmap, previewJdToRoadmap } from "../services/jdRoadmapService.js";
import { applyScheduleRecovery, getTodayScheduleAndFeasibility } from "../services/schedulerService.js";
import { completeSpacedRevision, computeAndSaveTopicMastery } from "../services/masteryService.js";
import { askAiMentor } from "../services/aiMentorService.js";

function computeNextSteps({ profile, roadmap, phases, modules, tasks, latestAssessment }) {
  const steps = [];

  if (!profile?.setupCompleted) {
    steps.push({
      id: "setup-profile",
      title: "Complete your Career Profile Setup",
      reason: "Tell us your education, current skills, and target role to personalize your roadmap.",
      type: "setup",
      actionUrl: "/career-setup",
      priority: "high",
    });
  }

  if (!latestAssessment) {
    steps.push({
      id: "initial-assessment",
      title: `Take ${profile?.targetRole || "Role"} Readiness Assessment`,
      reason: "Verify your current knowledge so your roadmap skips mastered topics and targets real gaps.",
      type: "assessment",
      actionUrl: "/assessments",
      priority: "high",
    });
  }

  if (roadmap && modules.length > 0) {
    const revisionMods = modules.filter((m) => m.status === "needs_revision");
    for (const m of revisionMods.slice(0, 2)) {
      steps.push({
        id: `rev-${m._id}`,
        title: `Revise ${m.title}`,
        reason: `Flagged for revision (${m.skillTag || "Core"}) — ~${m.estimatedMinutes} min`,
        type: "revision",
        moduleId: m._id,
        priority: "high",
      });
    }

    const inProgressMods = modules.filter((m) => m.status === "in_progress");
    for (const m of inProgressMods.slice(0, 2)) {
      steps.push({
        id: `prog-${m._id}`,
        title: m.practicalTasks?.[0] || `Complete ${m.title}`,
        reason: `In progress (${m.skillTag || m.difficulty}) — ~${m.estimatedMinutes} min`,
        type: m.isProjectModule ? "project" : "module",
        moduleId: m._id,
        priority: "high",
      });
    }

    const availableMods = modules.filter((m) => m.status === "available");
    for (const m of availableMods.slice(0, 2)) {
      steps.push({
        id: `avail-${m._id}`,
        title: `Start ${m.title}`,
        reason: `Next available module (${m.difficulty}) — ~${m.estimatedMinutes} min`,
        type: m.isProjectModule ? "project" : "module",
        moduleId: m._id,
        priority: "medium",
      });
    }
  }

  const pendingTasks = tasks.filter((t) => !t.completed).slice(0, 2);
  for (const t of pendingTasks) {
    if (steps.length >= 6) break;
    steps.push({
      id: `task-${t._id}`,
      title: t.title,
      reason: `${t.week} • ${t.estimatedMinutes} min`,
      type: t.taskType || "task",
      taskId: t._id,
      priority: t.priority || "medium",
    });
  }

  return steps.slice(0, 6);
}

async function buildDashboardPayload(userId, user) {
  const [profile, roadmap, assessments, skills, activities, resumes] = await Promise.all([
    CareerProfile.findOne({ userId }),
    CareerRoadmap.findOne({ userId, status: "active" }).sort({ createdAt: -1 }),
    AssessmentResult.find({ userId }).sort({ createdAt: -1 }),
    Skill.find({ userId }).sort({ skillName: 1 }),
    LearningActivity.find({ userId }).sort({ timestamp: -1 }).limit(100),
    Resume.find({ userId }).sort({ createdAt: -1 }).limit(5),
  ]);

  let phases = [];
  let modules = [];
  let tasks = [];
  let progress = null;

  if (roadmap) {
    [phases, modules, tasks, progress] = await Promise.all([
      RoadmapPhase.find({ roadmapId: roadmap._id, userId }).sort({ sequence: 1 }),
      LearningModule.find({ roadmapId: roadmap._id, userId }).sort({ sequence: 1 }),
      LearningTask.find({ roadmapId: roadmap._id, userId }).sort({ scheduledDate: 1, createdAt: 1 }),
      LearningProgress.findOne({ roadmapId: roadmap._id, userId }),
    ]);
  }

  // Group modules under phases
  const modulesByPhase = new Map();
  for (const m of modules) {
    const key = String(m.phaseId);
    if (!modulesByPhase.has(key)) modulesByPhase.set(key, []);
    modulesByPhase.get(key).push(m);
  }

  const enrichedPhases = phases.map((p) => ({
    ...p.toObject(),
    modules: modulesByPhase.get(String(p._id)) || [],
  }));

  const skillsMastered = skills.filter((s) =>
    ["Advanced", "Job Ready"].includes(s.currentLevel)
  ).length;
  const skillsInProgress = skills.filter((s) =>
    ["Beginner", "Intermediate"].includes(s.currentLevel)
  ).length;
  const skillsRemaining = skills.filter((s) => s.currentLevel === "Not Started").length;

  const projectModules = modules.filter((m) => m.isProjectModule);
  const completedProjects = projectModules.filter((m) => m.status === "completed").length;
  const pendingProjects = projectModules.filter((m) => m.status !== "completed").length;

  const totalMinutesLogged = activities.reduce((s, a) => s + (a.durationMinutes || 0), 0);
  const completedModuleMinutes = modules
    .filter((m) => m.status === "completed")
    .reduce((s, m) => s + (m.estimatedMinutes || 0), 0);
  const learningHours = Math.round(((totalMinutesLogged + completedModuleMinutes) / 60) * 10) / 10;

  const remainingMinutes = modules
    .filter((m) => m.status !== "completed")
    .reduce((s, m) => s + (m.estimatedMinutes || 0), 0);
  const estimatedRemainingHours = Math.round(remainingMinutes / 60);

  const stageProgress = enrichedPhases.map((p) => ({
    name: `P${p.sequence}: ${p.title.split(" ").slice(0, 2).join(" ")}`,
    fullName: p.title,
    progress: p.progress,
    completed: p.completedTasks,
    total: p.totalTasks,
  }));

  const latestAssessment = assessments[0] || null;

  const nextSteps = computeNextSteps({
    profile,
    roadmap,
    phases: enrichedPhases,
    modules,
    tasks,
    latestAssessment,
  });

  const targetJobRole =
    roadmap?.targetRole ||
    profile?.customTargetRole ||
    profile?.targetRole ||
    user?.targetRole ||
    "Full Stack Developer";

  const metrics = {
    currentCareerLevel: profile?.careerStatus || profile?.experienceLevel || "Not Set",
    targetJobRole,
    overallCompletion: roadmap?.overallProgress ?? 0,
    skillsMastered,
    skillsInProgress,
    skillsRemaining,
    completedProjects,
    pendingProjects,
    assessmentsCompleted: assessments.length,
    learningHours,
    currentStreak: progress?.streakDays || 0,
    estimatedRemainingHours,
  };

  const adaptive = await computeAdaptiveAnalytics({
    userId,
    roadmap,
    phases: enrichedPhases,
    modules,
    tasks,
    skills,
  });

  return {
    profile,
    roadmap,
    phases: enrichedPhases,
    tasks,
    progress,
    metrics,
    stageProgress,
    nextSteps,
    latestAssessment,
    skills,
    revisionQueue: adaptive.revisionQueue,
    recommendations: adaptive.recommendations,
    analytics: adaptive.analytics,
    resumes: resumes.map((r) => ({ _id: r._id, fileName: r.fileName || "Resume", createdAt: r.createdAt })),
  };
}

export async function getCareerProfile(req, res, next) {
  try {
    const [profile, skillProfile, resumes] = await Promise.all([
      CareerProfile.findOne({ userId: req.user._id }),
      SkillProfile.findOne({ userId: req.user._id }).sort({ createdAt: -1 }),
      Resume.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(5),
    ]);

    const detectedResumeSkills = skillProfile?.technicalSkills || [];

    return res.json({
      profile,
      detectedResumeSkills,
      resumes: resumes.map((r) => ({ _id: r._id, fileName: r.fileName || "Uploaded Resume", createdAt: r.createdAt })),
    });
  } catch (err) {
    next(err);
  }
}

export async function saveCareerProfile(req, res, next) {
  try {
    const {
      education,
      careerStatus,
      targetRole,
      customTargetRole,
      selfAssessedSkills,
      learningPreferences,
      careerPreferences,
      additionalInfo,
    } = req.body;

    const effectiveRole = (customTargetRole || targetRole || "Full Stack Developer").trim();

    const profile = await CareerProfile.findOneAndUpdate(
      { userId: req.user._id },
      {
        $set: {
          education: education || {},
          careerStatus: careerStatus || "Student",
          experienceLevel: careerStatus || "Entry Level",
          targetRole: targetRole || effectiveRole,
          customTargetRole: customTargetRole || "",
          selfAssessedSkills: Array.isArray(selfAssessedSkills) ? selfAssessedSkills : [],
          learningPreferences: learningPreferences || {},
          careerPreferences: careerPreferences || {},
          additionalInfo: additionalInfo || {},
          setupCompleted: true,
        },
      },
      { new: true, upsert: true }
    );

    // Keep User.targetRole synced
    await User.findByIdAndUpdate(req.user._id, { targetRole: effectiveRole });

    // Upsert Skill records from self-assessed skills
    for (const item of profile.selfAssessedSkills || []) {
      await Skill.findOneAndUpdate(
        { userId: req.user._id, skillName: item.skillName },
        {
          $set: {
            category: item.category || "Programming",
            selfAssessedLevel: item.selfLevel || "Beginner",
          },
          $setOnInsert: {
            userId: req.user._id,
            skillName: item.skillName,
            currentLevel: item.selfLevel === "Beginner" ? "Beginner" : "Beginner",
            targetLevel: "Advanced",
          },
        },
        { upsert: true, new: true }
      );
    }

    await LearningActivity.create({
      userId: req.user._id,
      activityType: "profile_setup",
      durationMinutes: 5,
      details: `Configured Career Profile for ${effectiveRole}`,
    });

    return res.json({ profile });
  } catch (err) {
    next(err);
  }
}

export async function getRoadmapDashboard(req, res, next) {
  try {
    const payload = await buildDashboardPayload(req.user._id, req.user);
    return res.json(payload);
  } catch (err) {
    next(err);
  }
}

export async function generateRoadmapHandler(req, res, next) {
  try {
    const profile = await CareerProfile.findOne({ userId: req.user._id });
    const latestAssessment = await AssessmentResult.findOne({ userId: req.user._id }).sort({
      createdAt: -1,
    });

    const targetRoleOverride = req.body?.targetRole;
    if (targetRoleOverride && profile) {
      profile.targetRole = targetRoleOverride;
      profile.customTargetRole = "";
      await profile.save();
    }
    if (targetRoleOverride) {
      await User.findByIdAndUpdate(req.user._id, { targetRole: targetRoleOverride });
    }

    const roadmap = await generatePersonalizedRoadmap({
      userId: req.user._id,
      profile,
      latestAssessment,
      targetRoleOverride,
    });

    await Promise.all([
      LearningActivity.create({
        userId: req.user._id,
        activityType: "roadmap_generated",
        durationMinutes: 5,
        details: `Generated v${roadmap.roadmapVersion} roadmap for ${roadmap.targetRole}`,
      }),
      UserActivity.create({
        userId: req.user._id,
        action: "Career Roadmap Generated",
        details: `v${roadmap.roadmapVersion} personalized roadmap for ${roadmap.targetRole}`,
      }),
    ]);

    const dashboard = await buildDashboardPayload(req.user._id, req.user);
    return res.status(201).json(dashboard);
  } catch (err) {
    next(err);
  }
}

export async function updateModuleStatus(req, res, next) {
  try {
    const { moduleId } = req.params;
    const { status } = req.body;
    const allowed = ["available", "in_progress", "completed", "needs_revision"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: "Invalid module status." });
    }

    const mod = await LearningModule.findOne({ _id: moduleId, userId: req.user._id });
    if (!mod) return res.status(404).json({ message: "Module not found." });

    mod.status = status;
    mod.completedAt = status === "completed" ? new Date() : null;
    await mod.save();

    // Recalculate phase progress
    const phaseModules = await LearningModule.find({ phaseId: mod.phaseId, userId: req.user._id });
    const completedCount = phaseModules.filter((m) => m.status === "completed").length;
    const totalCount = phaseModules.length;
    const phaseProgress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    let phaseStatus = "available";
    if (completedCount === totalCount && totalCount > 0) phaseStatus = "completed";
    else if (phaseModules.some((m) => m.status === "in_progress") || completedCount > 0)
      phaseStatus = "in_progress";
    else if (phaseModules.some((m) => m.status === "needs_revision"))
      phaseStatus = "needs_revision";

    await RoadmapPhase.findByIdAndUpdate(mod.phaseId, {
      completedTasks: completedCount,
      totalTasks: totalCount,
      progress: phaseProgress,
      status: phaseStatus,
    });

    // Recalculate overall roadmap progress & auto-unlock dependent modules
    const allModules = await LearningModule.find({ roadmapId: mod.roadmapId, userId: req.user._id });
    if (status === "completed") {
      const doneSet = new Set(
        allModules.filter((m) => m.status === "completed").map((m) => m.title.toLowerCase())
      );
      for (const candidate of allModules) {
        if (candidate.status === "locked") {
          const allPrereqsMet = (candidate.prerequisites || []).every((p) =>
            doneSet.has(p.toLowerCase())
          );
          if (allPrereqsMet) {
            candidate.status = "available";
            await candidate.save();
          }
        }
      }
    }
    const allDone = allModules.filter((m) => m.status === "completed").length;
    const overallProgress =
      allModules.length > 0 ? Math.round((allDone / allModules.length) * 100) : 0;
    const remMinutes = allModules
      .filter((m) => m.status !== "completed")
      .reduce((s, m) => s + (m.estimatedMinutes || 0), 0);

    await CareerRoadmap.findByIdAndUpdate(mod.roadmapId, {
      overallProgress,
      estimatedWorkloadHours: Math.round(remMinutes / 60),
    });

    // Update streak in LearningProgress
    const today = new Date().toISOString().slice(0, 10);
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    const lp = await LearningProgress.findOne({ roadmapId: mod.roadmapId, userId: req.user._id });
    if (lp) {
      if (status === "completed") {
        if (lp.lastActivityDate === today) lp.streakDays = Math.max(1, lp.streakDays);
        else if (lp.lastActivityDate === yesterday) lp.streakDays += 1;
        else lp.streakDays = 1;
        lp.lastActivityDate = today;
      }
      lp.progressPct = overallProgress;
      await lp.save();
    }

    if (status === "completed" || status === "in_progress") {
      await LearningActivity.create({
        userId: req.user._id,
        activityType: status === "completed" ? "module_completed" : "module_started",
        relatedModuleId: mod._id,
        relatedSkill: mod.skillTag || "",
        durationMinutes: status === "completed" ? mod.estimatedMinutes || 30 : 5,
        details: `${status === "completed" ? "Completed" : "Started"} ${mod.title}`,
      });
    }

    const dashboard = await buildDashboardPayload(req.user._id, req.user);
    return res.json(dashboard);
  } catch (err) {
    next(err);
  }
}

export async function toggleLearningTask(req, res, next) {
  try {
    const { taskId } = req.params;
    const task = await LearningTask.findOne({ _id: taskId, userId: req.user._id });
    if (!task) return res.status(404).json({ message: "Task not found." });

    const todayStr = new Date().toISOString().slice(0, 10);
    if (task.scheduledDate && task.scheduledDate > todayStr) {
      return res.status(403).json({
        locked: true,
        scheduledDate: task.scheduledDate,
        message: `This task is scheduled for ${task.scheduledDate} and is locked until then.`,
      });
    }

    const nextCompleted = !task.completed;
    task.completed = nextCompleted;
    task.status = nextCompleted ? "completed" : "pending";
    task.completedAt = nextCompleted ? new Date() : null;
    await task.save();

    if (nextCompleted) {
      const today = new Date().toISOString().slice(0, 10);
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      const lp = await LearningProgress.findOne({ roadmapId: task.roadmapId, userId: req.user._id });
      if (lp) {
        if (lp.lastActivityDate === today) lp.streakDays = Math.max(1, lp.streakDays);
        else if (lp.lastActivityDate === yesterday) lp.streakDays += 1;
        else lp.streakDays = 1;
        lp.lastActivityDate = today;
        await lp.save();
      }

      await LearningActivity.create({
        userId: req.user._id,
        activityType: "task_completed",
        relatedModuleId: task.moduleId,
        durationMinutes: task.estimatedMinutes || 30,
        details: `Completed task: ${task.title}`,
      });
    }

    const dashboard = await buildDashboardPayload(req.user._id, req.user);
    return res.json(dashboard);
  } catch (err) {
    next(err);
  }
}

export async function getRoadmapHistory(req, res, next) {
  try {
    const roadmaps = await CareerRoadmap.find({ userId: req.user._id }).sort({
      roadmapVersion: -1,
      createdAt: -1,
    });
    return res.json({ roadmaps });
  } catch (err) {
    next(err);
  }
}

export async function getCurriculumTopicHandler(req, res, next) {
  try {
    const detail = await getTopicDetailForUser(req.params.slug, req.user._id);
    if (detail.locked) {
      return res.status(403).json(detail);
    }
    if (!detail.topic) {
      return res.status(404).json({ message: "Topic curriculum not found yet." });
    }
    return res.json(detail);
  } catch (err) {
    next(err);
  }
}

export async function saveTopicNoteHandler(req, res, next) {
  try {
    const note = await saveUserTopicNote(req.user._id, req.params.slug, req.body || {});
    return res.json({ userNote: note });
  } catch (err) {
    next(err);
  }
}

export async function submitTopicAssessmentHandler(req, res, next) {
  try {
    const result = await submitTopicAssessment(
      req.user._id,
      req.params.slug,
      req.body?.answers || []
    );
    if (!result) {
      return res.status(404).json({ message: "No assessment questions found for this topic." });
    }
    return res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getCareerAnalyticsHandler(req, res, next) {
  try {
    const dashboard = await buildDashboardPayload(req.user._id, req.user);
    return res.json({
      analytics: dashboard.analytics,
      recommendations: dashboard.recommendations,
      revisionQueue: dashboard.revisionQueue,
    });
  } catch (err) {
    next(err);
  }
}

export async function previewJdRoadmapHandler(req, res, next) {
  try {
    const preview = await previewJdToRoadmap(req.user._id, req.body?.jobDescription || "");
    return res.json(preview);
  } catch (err) {
    next(err);
  }
}

export async function applyJdRoadmapHandler(req, res, next) {
  try {
    const result = await applyJdModulesToRoadmap(req.user._id, req.body?.approvedModules || []);
    const dashboard = await buildDashboardPayload(req.user._id, req.user);
    return res.json({ ...result, dashboard });
  } catch (err) {
    next(err);
  }
}

export async function getTodayLearningHandler(req, res, next) {
  try {
    const budgetMinutes = req.query?.budgetMinutes ? Number(req.query.budgetMinutes) : undefined;
    const data = await getTodayScheduleAndFeasibility(req.user._id, { budgetMinutes });
    return res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function recoverScheduleHandler(req, res, next) {
  try {
    const data = await applyScheduleRecovery(
      req.user._id,
      req.body?.mode || "extend_deadline",
      req.body?.dailyHours
    );
    return res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function getTopicMasteryHandler(req, res, next) {
  try {
    const mastery = await computeAndSaveTopicMastery(req.user._id, req.params.slug);
    return res.json(mastery);
  } catch (err) {
    next(err);
  }
}

export async function completeRevisionHandler(req, res, next) {
  try {
    const result = await completeSpacedRevision(
      req.user._id,
      req.params.slug,
      req.body?.performanceOk !== false
    );
    return res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function askAiMentorHandler(req, res, next) {
  try {
    const reply = await askAiMentor({
      userId: req.user._id,
      topicSlug: req.body?.topicSlug,
      question: req.body?.question,
      mode: req.body?.mode || "tutor",
    });
    return res.json(reply);
  } catch (err) {
    next(err);
  }
}
