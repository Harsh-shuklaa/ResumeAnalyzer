import Assessment from "../models/Assessment.js";
import AssessmentResult from "../models/AssessmentResult.js";
import CareerProfile from "../models/CareerProfile.js";
import Skill from "../models/Skill.js";
import LearningActivity from "../models/LearningActivity.js";
import UserActivity from "../models/UserActivity.js";
import {
  buildInitialAssessment,
  evaluateAssessment,
} from "../services/assessmentEngine.js";

const SUPPORTED_ROLES = [
  "MERN Stack Developer",
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Java Developer",
  "Software Engineer",
  "Data Analyst",
  "Python Developer",
  "AI/ML Engineer",
  "DevOps Engineer",
];

export async function startAssessment(req, res, next) {
  try {
    const profile = await CareerProfile.findOne({ userId: req.user._id });
    const targetRole =
      req.body.targetRole ||
      profile?.customTargetRole ||
      profile?.targetRole ||
      req.user.targetRole ||
      "MERN Stack Developer";
    const assessmentType = req.body.assessmentType || "initial_readiness";

    const questions = buildInitialAssessment(
      targetRole,
      profile?.selfAssessedSkills || []
    );

    const assessment = await Assessment.create({
      userId: req.user._id,
      targetRole,
      assessmentType,
      moduleId: req.body.moduleId || null,
      questions,
    });

    return res.status(201).json({
      assessmentId: assessment._id,
      targetRole,
      assessmentType,
      questions,
    });
  } catch (err) {
    next(err);
  }
}

export async function submitAssessment(req, res, next) {
  try {
    const { assessmentId } = req.params;
    const answers = req.body.answers || {};

    const assessment = await Assessment.findOne({
      _id: assessmentId,
      userId: req.user._id,
    });
    if (!assessment) {
      return res.status(404).json({ message: "Assessment not found." });
    }

    const profile = await CareerProfile.findOne({ userId: req.user._id });
    const evaluation = evaluateAssessment({
      assessment,
      answers,
      selfAssessedSkills: profile?.selfAssessedSkills || [],
    });

    const result = await AssessmentResult.create({
      userId: req.user._id,
      assessmentId: assessment._id,
      targetRole: assessment.targetRole,
      assessmentType: assessment.assessmentType || "initial_readiness",
      ...evaluation,
    });

    // Update CareerProfile knowledgeProfile
    if (profile) {
      profile.knowledgeProfile = {
        strongTopics: evaluation.strongTopics,
        weakTopics: evaluation.weakTopics,
        unknownTopics: evaluation.unknownTopics,
        revisionTopics: evaluation.revisionTopics,
        confidenceScore: evaluation.skillConfidence,
        lastAssessedAt: new Date(),
      };
      await profile.save();
    }

    // Update Skill records with assessment evidence
    for (const item of evaluation.selfVsVerified) {
      await Skill.findOneAndUpdate(
        { userId: req.user._id, skillName: item.skill },
        {
          $set: {
            assessmentScore: item.scorePct,
            currentLevel: item.verifiedLevel,
            confidence: item.scorePct,
            needsRevision: item.scorePct < 70,
            lastPracticedAt: new Date(),
          },
          $setOnInsert: {
            userId: req.user._id,
            skillName: item.skill,
            category: "Assessed",
            selfAssessedLevel:
              item.selfLevel === "Unreported" ? "Not Started" : item.selfLevel,
            targetLevel: "Advanced",
          },
          $push: {
            evidence: {
              source: "assessment",
              detail: `${assessment.targetRole} assessment (${item.scorePct}%)`,
              score: item.scorePct,
              date: new Date(),
            },
          },
        },
        { upsert: true, new: true }
      );
    }

    await Promise.all([
      LearningActivity.create({
        userId: req.user._id,
        activityType: "assessment_completed",
        durationMinutes: 10,
        details: `${assessment.targetRole} assessment: ${evaluation.scorePct}%`,
      }),
      UserActivity.create({
        userId: req.user._id,
        action: "Readiness Assessment",
        details: `${assessment.targetRole} — ${evaluation.scorePct}% (${evaluation.correctCount}/${evaluation.totalQuestions})`,
      }),
    ]);

    return res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function listAssessmentResults(req, res, next) {
  try {
    const results = await AssessmentResult.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(15);
    return res.json({ roles: SUPPORTED_ROLES, results });
  } catch (err) {
    next(err);
  }
}
