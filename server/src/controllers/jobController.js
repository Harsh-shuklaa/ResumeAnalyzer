import JobDescription from "../models/JobDescription.js";
import JobMatch from "../models/JobMatch.js";
import Resume from "../models/Resume.js";
import SkillProfile from "../models/SkillProfile.js";
import UserActivity from "../models/UserActivity.js";
import { callMlAnalyze, callMlMatch } from "../services/mlClient.js";

export async function matchJob(req, res, next) {
  try {
    const title = (req.body.title || "Target Role").trim();
    const company = (req.body.company || "").trim();
    const jobDescription = (req.body.jobDescription || req.body.job_description || "").trim();

    if (jobDescription.length < 20) {
      return res.status(400).json({ message: "Job description must be at least 20 characters." });
    }

    let resumeDoc = null;
    if (req.body.resumeId) {
      resumeDoc = await Resume.findOne({ _id: req.body.resumeId, userId: req.user._id });
    }
    if (!resumeDoc && !req.file && !req.body.resumeText) {
      resumeDoc = await Resume.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
    }

    let mlResult;
    let resumeText = (req.body.resumeText || "").trim();

    if (req.file) {
      mlResult = await callMlAnalyze({ file: req.file, jobDescription });
      resumeText = mlResult.raw_text || "";
      resumeDoc = await Resume.create({
        userId: req.user._id,
        filename: req.file.originalname,
        fileType: req.file.originalname.toLowerCase().endsWith(".docx") ? "docx" : "pdf",
        fileSizeBytes: req.file.size,
        rawText: resumeText,
      });
    } else {
      if (!resumeText && resumeDoc) {
        resumeText = resumeDoc.rawText;
      }
      if (!resumeText || resumeText.length < 20) {
        return res.status(400).json({
          message: "No resume found. Please upload a resume first or attach one.",
        });
      }
      mlResult = await callMlMatch({ resumeText, jobDescription });
      if (!resumeDoc) {
        resumeDoc = await Resume.create({
          userId: req.user._id,
          filename: "Inline_Resume.txt",
          fileType: "text",
          rawText: resumeText,
        });
      }
    }

    const jdDoc = await JobDescription.create({
      userId: req.user._id,
      title,
      company,
      rawText: jobDescription,
      requiredSkills: mlResult.missing_required_skills || [],
      preferredSkills: mlResult.missing_preferred_skills || [],
    });

    const matched = mlResult.matched_skills || [];
    const missing = mlResult.missing_skills || [];
    const explanation =
      matched.length > 0
        ? `Your ${matched.slice(0, 3).join(", ")} experience aligns with ${title}. ${
            missing.length > 0
              ? `Learning ${missing.slice(0, 2).join(" and ")} will strengthen your match.`
              : "Strong overall coverage!"
          }`
        : `Low direct skill overlap for ${title}; review the missing skills below.`;

    const matchDoc = await JobMatch.create({
      userId: req.user._id,
      resumeId: resumeDoc._id,
      jobDescriptionId: jdDoc._id,
      overallMatchScore: mlResult.overall_match_score ?? 0,
      semanticScore: mlResult.semantic_similarity_score ?? 0,
      tfidfScore: mlResult.cosine_similarity_score ?? 0,
      skillMatchScore: mlResult.skill_match_score ?? 0,
      matchedSkills: matched,
      missingSkills: missing,
      partiallyMatchedSkills: mlResult.missing_preferred_skills || [],
      explanation,
      recommendations: mlResult.insights?.suggestions || [],
    });

    await UserActivity.create({
      userId: req.user._id,
      action: "Job Matched",
      details: `${title}${company ? ` at ${company}` : ""} — ${matchDoc.overallMatchScore}% match`,
    });

    return res.status(201).json({
      matchId: matchDoc._id,
      jobDescriptionId: jdDoc._id,
      title,
      company,
      explanation,
      ...mlResult,
    });
  } catch (err) {
    next(err);
  }
}

export async function listJobMatches(req, res, next) {
  try {
    const items = await JobMatch.find({ userId: req.user._id })
      .populate("jobDescriptionId", "title company")
      .sort({ createdAt: -1 })
      .limit(20);
    return res.json({ count: items.length, items });
  } catch (err) {
    next(err);
  }
}

export async function getSkillGapSummary(req, res, next) {
  try {
    const latestMatch = await JobMatch.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
    const latestSkills = await SkillProfile.findOne({ userId: req.user._id }).sort({ createdAt: -1 });

    const matched = latestMatch?.matchedSkills || latestSkills?.technicalSkills || [];
    const missing = latestMatch?.missingSkills || [];
    const needsImprovement =
      latestMatch?.partiallyMatchedSkills || latestSkills?.needsImprovement || [];

    return res.json({
      matched,
      missing,
      needsImprovement,
      overallMatchScore: latestMatch?.overallMatchScore ?? null,
    });
  } catch (err) {
    next(err);
  }
}
