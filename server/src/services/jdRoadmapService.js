import CareerRoadmap from "../models/CareerRoadmap.js";
import LearningModule from "../models/LearningModule.js";
import LearningTask from "../models/LearningTask.js";
import RoadmapPhase from "../models/RoadmapPhase.js";
import Skill from "../models/Skill.js";
import SkillProfile from "../models/SkillProfile.js";
import UserActivity from "../models/UserActivity.js";
import { slugifyTopic } from "./curriculumService.js";

const JD_SKILL_CATALOG = [
  { key: "react", label: "React", moduleTitle: "React Core, State & Hooks", priority: "high" },
  { key: "node.js", label: "Node.js", moduleTitle: "Node.js & Event Loop", priority: "high" },
  { key: "express", label: "Express.js", moduleTitle: "Express.js & Middleware", priority: "high" },
  { key: "mongodb", label: "MongoDB", moduleTitle: "MongoDB Schema Design, CRUD & Indexing", priority: "high" },
  { key: "sql", label: "SQL", moduleTitle: "SQL", priority: "high" },
  { key: "dbms", label: "DBMS", moduleTitle: "DBMS", priority: "medium" },
  { key: "javascript", label: "JavaScript", moduleTitle: "JavaScript Core, Scope & Closures", priority: "high" },
  { key: "typescript", label: "TypeScript", moduleTitle: "TypeScript & Frontend Architecture", priority: "medium" },
  { key: "docker", label: "Docker", moduleTitle: "Docker Multi-Stage Builds & Compose", priority: "medium" },
  { key: "kubernetes", label: "Kubernetes", moduleTitle: "Kubernetes, CI/CD & Cloud Infrastructure", priority: "medium" },
  { key: "python", label: "Python", moduleTitle: "Pythonic Patterns, Generators & OOP", priority: "high" },
  { key: "java", label: "Java", moduleTitle: "Java Collections, HashMap & Multithreading", priority: "high" },
  { key: "system design", label: "System Design (HLD)", moduleTitle: "High-Level Design & Scalability", priority: "high" },
  { key: "lld", label: "Low-Level Design (LLD)", moduleTitle: "Low-Level Design & Design Patterns", priority: "medium" },
  { key: "dsa", label: "DSA", moduleTitle: "Arrays", priority: "high" },
  { key: "operating systems", label: "Operating Systems", moduleTitle: "Operating Systems", priority: "medium" },
  { key: "computer networks", label: "Computer Networks", moduleTitle: "Computer Networks", priority: "medium" },
];

export async function previewJdToRoadmap(userId, jobDescription) {
  const jdLower = String(jobDescription || "").toLowerCase();
  if (jdLower.trim().length < 20) {
    const err = new Error("Please paste a job description (at least 20 characters).");
    err.status = 400;
    throw err;
  }

  const [skills, skillProfile, roadmap] = await Promise.all([
    Skill.find({ userId }),
    SkillProfile.findOne({ userId }).sort({ createdAt: -1 }),
    CareerRoadmap.findOne({ userId, status: "active" }).sort({ createdAt: -1 }),
  ]);

  const userSkillSet = new Set([
    ...skills
      .filter((s) => s.currentLevel !== "Not Started")
      .map((s) => s.skillName.toLowerCase()),
    ...(skillProfile?.technicalSkills || []).map((s) => s.toLowerCase()),
  ]);

  const existingModules = roadmap
    ? await LearningModule.find({ userId, roadmapId: roadmap._id })
    : [];
  const existingTitles = new Set(existingModules.map((m) => m.title.toLowerCase()));

  const extractedSkills = [];
  const matchedSkills = [];
  const missingSkills = [];
  const proposedModules = [];

  for (const item of JD_SKILL_CATALOG) {
    if (jdLower.includes(item.key)) {
      extractedSkills.push(item.label);
      if (userSkillSet.has(item.key) || userSkillSet.has(item.label.toLowerCase())) {
        matchedSkills.push(item.label);
      } else {
        missingSkills.push(item.label);
        proposedModules.push({
          skill: item.label,
          moduleTitle: item.moduleTitle,
          slug: slugifyTopic(item.moduleTitle),
          priority: item.priority,
          alreadyInRoadmap: existingTitles.has(item.moduleTitle.toLowerCase()),
          reason: `Required in target Job Description, but not yet verified in your active skill profile.`,
        });
      }
    }
  }

  return {
    hasActiveRoadmap: Boolean(roadmap),
    extractedSkills,
    matchedSkills,
    missingSkills,
    proposedModules,
  };
}

export async function applyJdModulesToRoadmap(userId, approvedModules = []) {
  const roadmap = await CareerRoadmap.findOne({ userId, status: "active" }).sort({ createdAt: -1 });
  if (!roadmap) {
    const err = new Error("Generate a Career Roadmap first before applying JD modules.");
    err.status = 400;
    throw err;
  }

  const cleanApproved = Array.isArray(approvedModules) ? approvedModules.filter((m) => m?.moduleTitle) : [];
  if (cleanApproved.length === 0) {
    const err = new Error("Select at least one module to add to your roadmap.");
    err.status = 400;
    throw err;
  }

  const existingPhases = await RoadmapPhase.find({ userId, roadmapId: roadmap._id }).sort({ sequence: 1 });
  let bridgePhase = existingPhases.find((p) => p.title === "JD Skill Gap Bridge");
  if (!bridgePhase) {
    bridgePhase = await RoadmapPhase.create({
      userId,
      roadmapId: roadmap._id,
      title: "JD Skill Gap Bridge",
      description: "Modules approved from your target Job Description gap analysis.",
      sequence: existingPhases.length + 1,
      estimatedHours: cleanApproved.length * 2,
      estimatedDuration: `${Math.max(2, cleanApproved.length * 2)} days`,
      totalTasks: cleanApproved.length,
      completedTasks: 0,
      progress: 0,
      status: "in_progress",
    });
  }

  const existingMods = await LearningModule.find({ userId, roadmapId: roadmap._id });
  const existingTitles = new Set(existingMods.map((m) => m.title.toLowerCase()));
  let seq = existingMods.filter((m) => String(m.phaseId) === String(bridgePhase._id)).length;
  let addedCount = 0;

  for (const item of cleanApproved) {
    if (existingTitles.has(item.moduleTitle.toLowerCase())) {
      await LearningModule.findOneAndUpdate(
        { userId, roadmapId: roadmap._id, title: item.moduleTitle, status: "locked" },
        { $set: { status: "available" } }
      );
      continue;
    }

    seq += 1;
    addedCount += 1;
    const modDoc = await LearningModule.create({
      userId,
      roadmapId: roadmap._id,
      phaseId: bridgePhase._id,
      title: item.moduleTitle,
      skillTag: item.skill || "JD Skill",
      description: item.reason || "Added from Job Description gap analysis.",
      whyItMatters: item.reason || "Directly required by your target Job Description.",
      sequence: seq,
      difficulty: item.priority === "high" ? "Intermediate" : "Beginner",
      estimatedMinutes: 90,
      status: "available",
      concepts: [item.skill || item.moduleTitle],
      practicalTasks: [`Complete ${item.moduleTitle} & review JD requirements`],
    });

    await LearningTask.create({
      userId,
      roadmapId: roadmap._id,
      phaseId: bridgePhase._id,
      moduleId: modDoc._id,
      week: `Phase ${bridgePhase.sequence}`,
      title: `Study & Practice: ${item.moduleTitle}`,
      description: item.reason || "",
      taskType: "coding",
      scheduledDate: new Date().toISOString().slice(0, 10),
      estimatedMinutes: 45,
      priority: item.priority || "high",
      difficulty: "Intermediate",
      platform: "SmartHire AI",
      practiceUrl: `/roadmap/topic/${slugifyTopic(item.moduleTitle)}`,
      source: "adaptive",
    });
  }

  await UserActivity.create({
    userId,
    action: "JD Roadmap Updated",
    details: `Approved ${cleanApproved.length} module(s) from Job Description (${addedCount} new added)`,
  });

  return { addedCount, approvedCount: cleanApproved.length };
}
