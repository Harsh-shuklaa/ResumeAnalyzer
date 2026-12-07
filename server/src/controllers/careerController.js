import CareerRoadmap from "../models/CareerRoadmap.js";
import CareerProfile from "../models/CareerProfile.js";
import AssessmentResult from "../models/AssessmentResult.js";
import InterviewSession from "../models/InterviewSession.js";
import JobApplication from "../models/JobApplication.js";
import JobMatch from "../models/JobMatch.js";
import LearningProgress from "../models/LearningProgress.js";
import ProjectReport from "../models/ProjectReport.js";
import ResumeAnalysis from "../models/ResumeAnalysis.js";
import SkillProfile from "../models/SkillProfile.js";
import UserActivity from "../models/UserActivity.js";

const ROLE_WEEK_TEMPLATES = {
  "Frontend Developer": [
    "JavaScript Internals & Async Patterns",
    "React Hooks, State & Performance",
    "TypeScript & Component Architecture",
  ],
  "Python Developer": [
    "Pythonic Patterns, OOP & Typing",
    "FastAPI / Django REST & SQL Modeling",
    "Async Workers, Caching & Containerization",
  ],
  "Java Developer": [
    "Java Collections, Streams & Concurrency",
    "Spring Boot REST APIs & JPA/Hibernate",
    "Microservices, SQL Tuning & Docker",
  ],
  "Data Scientist": [
    "Python, NumPy & Pandas Data Pipelines",
    "Scikit-learn Feature Engineering & Validation",
    "NLP Embeddings & Model Deployment",
  ],
  "DevOps Engineer": [
    "Linux, Networking & Shell Automation",
    "Docker & Kubernetes Orchestration",
    "CI/CD Pipelines & Cloud Observability",
  ],
};

function buildDefaultWeeks(targetRole, missingSkills = []) {
  const roleThemes = ROLE_WEEK_TEMPLATES[targetRole] || [
    "Core Language & Problem Solving",
    "Backend / Frontend Architecture",
    "Databases, APIs & Deployment",
  ];
  const s1 = missingSkills[0] || "TypeScript";
  const s2 = missingSkills[1] || "Docker";
  return [
    {
      week: "Week 1",
      title: roleThemes[0],
      tasks: [
        "Master core syntax, data structures & clean patterns",
        "Solve 10 medium problems on arrays, maps & recursion",
        "Refactor an existing project file for readability",
      ],
      assignment: `Build a CLI or utility module demonstrating ${roleThemes[0]}.`,
      estimatedHours: 7,
    },
    {
      week: "Week 2",
      title: `${s1} & ${roleThemes[1]}`,
      tasks: [
        `Learn core concepts and pitfalls of ${s1}`,
        `Build a hands-on feature module using ${s1}`,
        "Add input validation & structured error handling",
      ],
      assignment: `Create a mini project integrating ${s1} with clean API/UI boundaries.`,
      estimatedHours: 8,
    },
    {
      week: "Week 3",
      title: `${s2} & ${roleThemes[2]}`,
      tasks: [
        `Set up production workflow with ${s2}`,
        "Optimize database queries, indexing & response latency",
        "Write clear README, architecture diagram & setup docs",
      ],
      assignment: `Deploy or containerize your project using ${s2} and document endpoints.`,
      estimatedHours: 8,
    },
    {
      week: "Week 4",
      title: "Testing & Interview Readiness",
      tasks: [
        "Write unit and integration tests for critical flows",
        "Review OS, DBMS, CN & System Design fundamentals",
        `Complete 2 mock interviews & 1 readiness test for ${targetRole}`,
      ],
      assignment: `Run SmartHire AI Interview + Readiness Test for ${targetRole} and target 75%+.`,
      estimatedHours: 7,
    },
  ];
}

async function resolveMissingSkillsForUser(userId) {
  const [latestMatch, careerProfile] = await Promise.all([
    JobMatch.findOne({ userId }).sort({ createdAt: -1 }),
    CareerProfile.findOne({ userId }).sort({ createdAt: -1 }),
  ]);
  return [
    ...new Set([
      ...(careerProfile?.weakestSkills || []),
      ...(latestMatch?.missingSkills || []),
    ]),
  ];
}

export async function getRoadmap(req, res, next) {
  try {
    let roadmap = await CareerRoadmap.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
    const targetRole = req.user.targetRole || "Full Stack Developer";
    if (!roadmap) {
      const missing = await resolveMissingSkillsForUser(req.user._id);
      roadmap = await CareerRoadmap.create({
        userId: req.user._id,
        targetRole,
        missingSkills: missing,
        weeks: buildDefaultWeeks(targetRole, missing),
      });
    }

    let progress = await LearningProgress.findOne({
      userId: req.user._id,
      roadmapId: roadmap._id,
    });
    if (!progress) {
      progress = await LearningProgress.create({
        userId: req.user._id,
        roadmapId: roadmap._id,
        completedTasks: [],
        progressPct: 0,
        streakDays: 0,
        lastActivityDate: "",
      });
    }

    return res.json({ roadmap, progress });
  } catch (err) {
    next(err);
  }
}

export async function regenerateRoadmap(req, res, next) {
  try {
    const targetRole = req.body?.targetRole || req.user.targetRole || "Full Stack Developer";
    const missing = await resolveMissingSkillsForUser(req.user._id);
    const roadmap = await CareerRoadmap.create({
      userId: req.user._id,
      targetRole,
      missingSkills: missing,
      weeks: buildDefaultWeeks(targetRole, missing),
    });

    const progress = await LearningProgress.create({
      userId: req.user._id,
      roadmapId: roadmap._id,
      completedTasks: [],
      progressPct: 0,
      streakDays: 0,
      lastActivityDate: "",
    });

    await UserActivity.create({
      userId: req.user._id,
      action: "Roadmap Regenerated",
      details: `Generated 30-day roadmap for ${targetRole} (${missing.slice(0, 3).join(", ") || "core stack"})`,
    });

    return res.status(201).json({ roadmap, progress });
  } catch (err) {
    next(err);
  }
}

export async function updateRoadmapProgress(req, res, next) {
  try {
    const { roadmapId, completedTasks } = req.body;
    const roadmap = await CareerRoadmap.findOne({ _id: roadmapId, userId: req.user._id });
    if (!roadmap) return res.status(404).json({ message: "Roadmap not found." });

    const totalTasks = roadmap.weeks.reduce((sum, w) => sum + w.tasks.length, 0);
    const cleanTasks = Array.isArray(completedTasks) ? completedTasks : [];
    const progressPct = totalTasks > 0 ? Math.round((cleanTasks.length / totalTasks) * 100) : 0;

    const existing = await LearningProgress.findOne({
      userId: req.user._id,
      roadmapId: roadmap._id,
    });

    const today = new Date().toISOString().slice(0, 10);
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    let streakDays = existing?.streakDays || 0;
    let lastActivityDate = existing?.lastActivityDate || "";

    if (cleanTasks.length > (existing?.completedTasks?.length || 0)) {
      if (lastActivityDate === today) {
        streakDays = Math.max(1, streakDays);
      } else if (lastActivityDate === yesterday) {
        streakDays += 1;
      } else {
        streakDays = 1;
      }
      lastActivityDate = today;
    }

    const progress = await LearningProgress.findOneAndUpdate(
      { userId: req.user._id, roadmapId: roadmap._id },
      { completedTasks: cleanTasks, progressPct, streakDays, lastActivityDate },
      { new: true, upsert: true }
    );

    if (progressPct === 100 && (existing?.progressPct || 0) < 100) {
      await UserActivity.create({
        userId: req.user._id,
        action: "Roadmap Completed",
        details: `Completed 100% of ${roadmap.targetRole} 30-day roadmap`,
      });
    }

    return res.json({ progress });
  } catch (err) {
    next(err);
  }
}

export async function listApplications(req, res, next) {
  try {
    const items = await JobApplication.find({ userId: req.user._id }).sort({ createdAt: -1 });
    return res.json({ count: items.length, items });
  } catch (err) {
    next(err);
  }
}

export async function createApplication(req, res, next) {
  try {
    const {
      companyName,
      company_name,
      jobRole,
      job_role,
      appliedDate,
      applied_date,
      resumeVersion,
      resume_version,
      matchScore,
      match_score,
      status,
      interviewDate,
      interview_date,
      notes,
    } = req.body;

    const doc = await JobApplication.create({
      userId: req.user._id,
      companyName: (companyName || company_name || "Target Company").trim(),
      jobTitle: (jobRole || job_role || "Software Engineer").trim(),
      applicationDate: appliedDate || applied_date ? new Date(appliedDate || applied_date) : new Date(),
      resumeVersion: resumeVersion || resume_version || "Resume.pdf",
      matchScore: Number(matchScore ?? match_score ?? 0),
      currentStatus: status || "Applied",
      notes: notes || "",
    });

    await UserActivity.create({
      userId: req.user._id,
      action: "Job Application Logged",
      details: `${doc.jobTitle} at ${doc.companyName} (${doc.currentStatus})`,
    });

    return res.status(201).json(doc);
  } catch (err) {
    next(err);
  }
}

export async function updateApplication(req, res, next) {
  try {
    const updates = {};
    if (req.body.status) updates.currentStatus = req.body.status;
    if (req.body.companyName) updates.companyName = req.body.companyName;
    if (req.body.jobRole) updates.jobTitle = req.body.jobRole;

    const updated = await JobApplication.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      updates,
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "Application not found." });
    return res.json(updated);
  } catch (err) {
    next(err);
  }
}

export async function removeApplication(req, res, next) {
  try {
    const deleted = await JobApplication.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!deleted) return res.status(404).json({ message: "Application not found." });
    return res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    next(err);
  }
}

export async function getDashboardData(req, res, next) {
  try {
    const [
      analyses,
      latestSkill,
      careerProfile,
      progress,
      applications,
      activities,
      interviews,
      assessments,
      projects,
    ] = await Promise.all([
      ResumeAnalysis.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(7),
      SkillProfile.findOne({ userId: req.user._id }).sort({ createdAt: -1 }),
      CareerProfile.findOne({ userId: req.user._id }).sort({ createdAt: -1 }),
      LearningProgress.findOne({ userId: req.user._id }).sort({ updatedAt: -1 }),
      JobApplication.find({ userId: req.user._id }),
      UserActivity.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(5),
      InterviewSession.find({ userId: req.user._id }),
      AssessmentResult.find({ userId: req.user._id }).sort({ createdAt: -1 }),
      ProjectReport.find({ userId: req.user._id }),
    ]);

    const latestAnalysis = analyses[0] || null;
    const skillsIdentified =
      (latestSkill?.technicalSkills?.length || 0) + (latestSkill?.softSkills?.length || 0);

    const scoreTrend = [...analyses]
      .reverse()
      .map((a, idx) => ({ label: `v${idx + 1}`, score: a.atsScore }));

    const completedTasksCount = progress?.completedTasks?.length || 0;
    const avgInterviewScore =
      interviews.length > 0
        ? Math.round(
            interviews.reduce((s, i) => s + (i.averageScore || 0), 0) / interviews.length
          )
        : 0;

    const resumeScore = latestAnalysis?.atsScore ?? 0;
    const latestAssessmentScore = assessments[0]?.scorePct ?? 0;
    const roadmapProgressPct = progress?.progressPct ?? 0;
    const overallReadiness = Math.round(
      resumeScore * 0.3 +
        latestAssessmentScore * 0.3 +
        avgInterviewScore * 0.2 +
        roadmapProgressPct * 0.2
    );

    return res.json({
      user: { name: req.user.name, targetRole: req.user.targetRole },
      hasResume: analyses.length > 0,
      hasCareerDna: Boolean(careerProfile),
      resumeScore,
      jobReadiness: latestAnalysis?.overallScore ?? 0,
      overallReadiness,
      skillsIdentified,
      recommendedRoles: latestAnalysis?.predictedRoles || [],
      strengths: latestAnalysis?.strengths || [],
      weaknesses: latestAnalysis?.weaknesses || [],
      roadmapProgressPct,
      completedTasksCount,
      interviewAttempts: interviews.length,
      avgInterviewScore,
      assessmentCount: assessments.length,
      latestAssessmentScore,
      projectsAnalyzed: projects.length,
      applicationStats: {
        total: applications.length,
        interviews: applications.filter((a) =>
          ["Interview", "Interview Scheduled", "Interview Completed"].includes(a.currentStatus || a.status)
        ).length,
        offers: applications.filter((a) =>
          ["Offered", "Offer Received"].includes(a.currentStatus || a.status)
        ).length,
      },
      scoreTrend,
      recentActivity: activities,
    });
  } catch (err) {
    next(err);
  }
}
