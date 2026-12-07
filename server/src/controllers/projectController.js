import Project from "../models/Project.js";
import ProjectAnalysis from "../models/ProjectAnalysis.js";
import ProjectIssue from "../models/ProjectIssue.js";
import UserActivity from "../models/UserActivity.js";
import { callProjectAnalyzeGithub, callProjectAnalyzeZip } from "../services/mlClient.js";

async function persistAnalysisResult(userId, result) {
  const pInfo = result.project || {};

  // Reuse existing project if same GitHub repo URL for this user, otherwise create new
  let project = null;
  if (pInfo.sourceType === "github" && pInfo.repositoryUrl) {
    project = await Project.findOne({
      userId,
      sourceType: "github",
      repositoryUrl: pInfo.repositoryUrl,
    });
  }

  const projectFields = {
    userId,
    name: pInfo.name || "Untitled Project",
    description: pInfo.description || "",
    sourceType: pInfo.sourceType || "zip",
    repositoryUrl: pInfo.repositoryUrl || "",
    owner: pInfo.owner || "",
    repoName: pInfo.repoName || "",
    branch: pInfo.branch || "",
    availableBranches: pInfo.availableBranches || [],
    visibility: pInfo.visibility || "zip",
    stars: pInfo.stars || 0,
    forks: pInfo.forks || 0,
    primaryLanguage: pInfo.primaryLanguage || "Unknown",
    programmingLanguages: pInfo.programmingLanguages || [],
    technologies: pInfo.technologies || [],
    latestScore: result.overallScore ?? 0,
    latestStatus: result.projectStatus || "Needs Improvement",
    lastAnalyzedAt: new Date(),
  };

  if (project) {
    Object.assign(project, projectFields);
    await project.save();
  } else {
    project = await Project.create(projectFields);
  }

  const analysis = await ProjectAnalysis.create({
    projectId: project._id,
    userId,
    overallScore: result.overallScore ?? 0,
    projectStatus: result.projectStatus || "Needs Improvement",
    categoryScores: result.categoryScores || [],
    analysisStatus: result.analysisStatus || "completed",
    analysisSummary: result.analysisSummary || "",
    structure: result.structure || {},
    technologies: result.technologies || {},
    readmeAnalysis: result.readmeAnalysis || {},
    codeQualityMetrics: result.codeQualityMetrics || {},
    dependencyAnalysis: result.dependencyAnalysis || {},
    strengths: result.strengths || [],
    weaknesses: result.weaknesses || [],
    recommendations: result.recommendations || [],
    stages: result.stages || [],
    startedAt: result.startedAt ? new Date(result.startedAt) : new Date(),
    completedAt: result.completedAt ? new Date(result.completedAt) : new Date(),
  });

  const issueDocs = (result.issues || []).map((iss) => ({
    projectId: project._id,
    analysisId: analysis._id,
    userId,
    category: iss.category || "Code Quality",
    severity: iss.severity || "Medium",
    title: iss.title || "Issue detected",
    description: iss.description || "",
    whyItMatters: iss.whyItMatters || "",
    filePath: iss.filePath || "",
    lineNumber: iss.lineNumber ?? null,
    recommendation: iss.recommendation || "",
    confidence: iss.confidence || "High",
    detectionMethod: iss.detectionMethod || "Static analysis",
    status: "open",
  }));

  const issues = issueDocs.length > 0 ? await ProjectIssue.insertMany(issueDocs) : [];

  await UserActivity.create({
    userId,
    action:
      project.sourceType === "github" ? "GitHub Project Analyzed" : "Project ZIP Analyzed",
    details: `${project.name} — Score ${analysis.overallScore}/100 (${issues.length} findings)`,
  });

  return { project, analysis, issues };
}

export async function getProjectDashboard(req, res, next) {
  try {
    const userId = req.user._id;
    const [projects, recentAnalyses, openCriticalCount, allOpenIssues] = await Promise.all([
      Project.find({ userId }).sort({ lastAnalyzedAt: -1 }),
      ProjectAnalysis.find({ userId })
        .sort({ createdAt: -1 })
        .limit(12)
        .populate("projectId", "name sourceType primaryLanguage visibility"),
      ProjectIssue.countDocuments({
        userId,
        status: "open",
        severity: { $in: ["Critical", "High"] },
      }),
      ProjectIssue.find({ userId, status: "open" }).select("category title severity").limit(200),
    ]);

    const totalProjects = projects.length;
    const averageScore =
      totalProjects > 0
        ? Math.round(projects.reduce((sum, p) => sum + (p.latestScore || 0), 0) / totalProjects)
        : 0;
    const projectsNeedingImprovement = projects.filter(
      (p) => p.latestStatus !== "Healthy"
    ).length;

    // Aggregate most frequently detected weaknesses
    const weaknessFreq = {};
    for (const a of recentAnalyses) {
      for (const w of a.weaknesses || []) {
        weaknessFreq[w] = (weaknessFreq[w] || 0) + 1;
      }
    }
    const topWeaknesses = Object.entries(weaknessFreq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([label, count]) => ({ label, count }));

    // Overall quality trend (chronological)
    const qualityTrend = [...recentAnalyses]
      .reverse()
      .map((a) => ({
        date: new Date(a.createdAt).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
        name: a.projectId?.name || "Project",
        score: a.overallScore,
      }));

    return res.json({
      stats: {
        totalProjects,
        averageScore,
        projectsNeedingImprovement,
        criticalIssuesDetected: openCriticalCount,
        totalOpenIssues: allOpenIssues.length,
      },
      topWeaknesses,
      qualityTrend,
      recentAnalyses,
      projects,
    });
  } catch (err) {
    next(err);
  }
}

export async function analyzeGithubProject(req, res, next) {
  try {
    const { repoUrl, branch } = req.body;
    if (!repoUrl || !repoUrl.trim()) {
      return res.status(400).json({ message: "Please provide a valid public GitHub URL." });
    }
    const result = await callProjectAnalyzeGithub({ repoUrl: repoUrl.trim(), branch });
    const saved = await persistAnalysisResult(req.user._id, result);
    return res.status(201).json(saved);
  } catch (err) {
    next(err);
  }
}

export async function analyzeZipProject(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Please upload a .zip project archive." });
    }
    const result = await callProjectAnalyzeZip({ file: req.file });
    const saved = await persistAnalysisResult(req.user._id, result);
    return res.status(201).json(saved);
  } catch (err) {
    next(err);
  }
}

export async function getProjectDetail(req, res, next) {
  try {
    const project = await Project.findOne({
      _id: req.params.projectId,
      userId: req.user._id,
    });
    if (!project) {
      return res.status(404).json({ message: "Project not found." });
    }

    const analyses = await ProjectAnalysis.find({
      projectId: project._id,
      userId: req.user._id,
    }).sort({ createdAt: -1 });

    const latestAnalysis = analyses[0] || null;
    const issues = latestAnalysis
      ? await ProjectIssue.find({
          analysisId: latestAnalysis._id,
          userId: req.user._id,
        }).sort({ createdAt: 1 })
      : [];

    return res.json({
      project,
      analysis: latestAnalysis,
      issues,
      history: analyses.map((a) => ({
        _id: a._id,
        overallScore: a.overallScore,
        projectStatus: a.projectStatus,
        createdAt: a.createdAt,
      })),
    });
  } catch (err) {
    next(err);
  }
}

export async function getAnalysisById(req, res, next) {
  try {
    const analysis = await ProjectAnalysis.findOne({
      _id: req.params.analysisId,
      userId: req.user._id,
    }).populate("projectId");
    if (!analysis) {
      return res.status(404).json({ message: "Analysis report not found." });
    }
    const issues = await ProjectIssue.find({
      analysisId: analysis._id,
      userId: req.user._id,
    });
    return res.json({
      project: analysis.projectId,
      analysis,
      issues,
    });
  } catch (err) {
    next(err);
  }
}

export async function toggleIssueStatus(req, res, next) {
  try {
    const issue = await ProjectIssue.findOne({
      _id: req.params.issueId,
      userId: req.user._id,
    });
    if (!issue) {
      return res.status(404).json({ message: "Issue not found." });
    }
    const nextStatus =
      req.body.status === "resolved" || req.body.status === "open"
        ? req.body.status
        : issue.status === "open"
        ? "resolved"
        : "open";
    issue.status = nextStatus;
    await issue.save();
    return res.json({ issue });
  } catch (err) {
    next(err);
  }
}

export async function deleteProject(req, res, next) {
  try {
    const project = await Project.findOneAndDelete({
      _id: req.params.projectId,
      userId: req.user._id,
    });
    if (!project) {
      return res.status(404).json({ message: "Project not found." });
    }
    await Promise.all([
      ProjectAnalysis.deleteMany({ projectId: project._id, userId: req.user._id }),
      ProjectIssue.deleteMany({ projectId: project._id, userId: req.user._id }),
    ]);
    return res.json({ message: "Project deleted." });
  } catch (err) {
    next(err);
  }
}
