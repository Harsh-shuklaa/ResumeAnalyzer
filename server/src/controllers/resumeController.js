import Resume from "../models/Resume.js";
import ResumeAnalysis from "../models/ResumeAnalysis.js";
import SkillProfile from "../models/SkillProfile.js";
import UserActivity from "../models/UserActivity.js";
import { callMlAnalyze } from "../services/mlClient.js";

export async function uploadAndAnalyzeResume(req, res, next) {
  try {
    const jobDescription = (
      req.body.jobDescription ||
      req.body.job_description ||
      "Looking for a Software Developer with Python, JavaScript, React, Node.js, SQL, and Git."
    ).trim();

    const resumeText = (req.body.resumeText || req.body.resume_text || "").trim();
    const file = req.file;

    if (!file && resumeText.length < 30) {
      return res
        .status(400)
        .json({ message: "Please upload a PDF/DOCX file or provide resume text (min 30 chars)." });
    }

    const mlResult = await callMlAnalyze({
      file,
      resumeText,
      jobDescription,
    });

    const existingCount = await Resume.countDocuments({ userId: req.user._id });
    const fileType = file
      ? file.originalname.toLowerCase().endsWith(".docx")
        ? "docx"
        : "pdf"
      : "text";

    const resumeDoc = await Resume.create({
      userId: req.user._id,
      filename: mlResult.filename || file?.originalname || "Pasted_Resume.txt",
      fileType,
      fileSizeBytes: file?.size || Buffer.byteLength(mlResult.raw_text || "", "utf8"),
      versionLabel: `v${existingCount + 1}`,
      rawText: mlResult.raw_text || resumeText,
      parsedData: {
        candidateName: mlResult.candidate_name || "",
        emails: mlResult.entities?.emails || [],
        phones: mlResult.entities?.phones || [],
        linkedin: mlResult.entities?.linkedin || [],
        github: mlResult.entities?.github || [],
        education: mlResult.eligibility?.resume_degrees || [],
        certifications: mlResult.certifications || [],
        experienceYears: mlResult.eligibility?.resume_years ?? null,
        sectionsFound: mlResult.sections_found || [],
      },
    });

    const params = mlResult.ats_breakdown?.parameters || [];
    const findParam = (prefix) =>
      params.find((p) => p.name.toLowerCase().includes(prefix))?.score ?? 0;

    const analysisDoc = await ResumeAnalysis.create({
      userId: req.user._id,
      resumeId: resumeDoc._id,
      overallScore: mlResult.overall_match_score ?? 0,
      atsScore: mlResult.ats_breakdown?.final_ats_score ?? 0,
      skillsScore: findParam("skill"),
      keywordsScore: findParam("keyword"),
      formattingScore: findParam("format"),
      atsBreakdown: mlResult.ats_breakdown || {},
      predictedRoles: mlResult.predicted_roles || [],
      strengths: mlResult.insights?.strengths || [],
      weaknesses: mlResult.insights?.weaknesses || [],
      suggestions: mlResult.insights?.suggestions || [],
      actionPlan: mlResult.action_plan || [],
      fullReport: {
        ...mlResult,
        resume_text: resumeDoc.rawText,
        job_description: jobDescription,
      },
    });

    await SkillProfile.create({
      userId: req.user._id,
      resumeId: resumeDoc._id,
      technicalSkills: mlResult.resume_skills?.technical_skills || [],
      softSkills: mlResult.resume_skills?.soft_skills || [],
      needsImprovement: mlResult.missing_preferred_skills || [],
    });

    await UserActivity.create({
      userId: req.user._id,
      action: "Resume Analyzed",
      details: `${resumeDoc.filename} (${resumeDoc.versionLabel}) — ATS ${analysisDoc.atsScore}/100`,
    });

    return res.status(201).json({
      id: analysisDoc._id,
      resumeId: resumeDoc._id,
      filename: resumeDoc.filename,
      versionLabel: resumeDoc.versionLabel,
      resume_text: resumeDoc.rawText,
      job_description: jobDescription,
      ...mlResult,
    });
  } catch (err) {
    if (err.response?.data?.detail) {
      return res.status(err.response.status || 400).json({ message: err.response.data.detail });
    }
    next(err);
  }
}

export async function listUserResumes(req, res, next) {
  try {
    const analyses = await ResumeAnalysis.find({ userId: req.user._id })
      .populate("resumeId", "filename fileType versionLabel createdAt parsedData")
      .sort({ createdAt: -1 })
      .limit(30);

    const items = analyses.map((a) => ({
      id: a._id,
      resumeId: a.resumeId?._id,
      filename: a.resumeId?.filename || "Resume",
      versionLabel: a.resumeId?.versionLabel || "v1",
      predicted_role: a.predictedRoles?.[0]?.category || "Developer",
      overall_match_score: a.overallScore,
      ats_score: a.atsScore,
      created_at: a.createdAt,
    }));

    return res.json({ count: items.length, items });
  } catch (err) {
    next(err);
  }
}

export async function getResumeAnalysisById(req, res, next) {
  try {
    const analysis = await ResumeAnalysis.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).populate("resumeId");

    if (!analysis) {
      return res.status(404).json({ message: "Analysis report not found." });
    }

    const skillProfile = await SkillProfile.findOne({
      resumeId: analysis.resumeId?._id,
      userId: req.user._id,
    });

    return res.json({
      id: analysis._id,
      filename: analysis.resumeId?.filename || "Resume",
      created_at: analysis.createdAt,
      report: {
        ...(analysis.fullReport || {}),
        id: analysis._id,
        filename: analysis.resumeId?.filename,
        resume_text: analysis.resumeId?.rawText || "",
        overall_match_score: analysis.overallScore,
        ats_breakdown: analysis.atsBreakdown,
        predicted_roles: analysis.predictedRoles,
        insights: {
          strengths: analysis.strengths,
          weaknesses: analysis.weaknesses,
          suggestions: analysis.suggestions,
        },
        action_plan: analysis.actionPlan,
        resume_skills: {
          technical_skills: skillProfile?.technicalSkills || [],
          soft_skills: skillProfile?.softSkills || [],
        },
        sections_found: analysis.resumeId?.parsedData?.sectionsFound || [],
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteUserResume(req, res, next) {
  try {
    const deleted = await ResumeAnalysis.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!deleted) {
      return res.status(404).json({ message: "Analysis not found." });
    }
    return res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    next(err);
  }
}
