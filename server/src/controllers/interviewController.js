import InterviewAnswer from "../models/InterviewAnswer.js";
import InterviewQuestion from "../models/InterviewQuestion.js";
import InterviewReport from "../models/InterviewReport.js";
import InterviewSession from "../models/InterviewSession.js";
import Resume from "../models/Resume.js";
import SkillProfile from "../models/SkillProfile.js";
import UserActivity from "../models/UserActivity.js";
import { callMlEvaluateAnswer } from "../services/mlClient.js";
import {
  buildFinalReportPayload,
  buildIntroQuestion,
  extractResumeContext,
  generateNextQuestion,
  getStagePlan,
} from "../services/interviewEngine.js";

const INTERVIEWER_PERSONA = {
  name: "Aarav Mehta",
  role: "Senior Technical Interviewer",
};

function sanitizeQuestion(qDoc) {
  if (!qDoc) return null;
  return {
    _id: qDoc._id,
    stage: qDoc.stage,
    category: qDoc.category,
    difficulty: qDoc.difficulty,
    questionType: qDoc.questionType,
    question: qDoc.question,
    sequenceNumber: qDoc.sequenceNumber,
  };
}

async function finalizeSession(session, userId) {
  const [answers, questions] = await Promise.all([
    InterviewAnswer.find({ sessionId: session._id }).sort({ createdAt: 1 }),
    InterviewQuestion.find({ sessionId: session._id }).sort({ sequenceNumber: 1 }),
  ]);

  const reportPayload = buildFinalReportPayload(answers, questions, session);
  session.status = "completed";
  session.currentStage = "Conclusion";
  session.endTime = new Date();
  session.averageScore = reportPayload.overallScore;
  session.overallScore = reportPayload.overallScore;
  session.totalQuestions = answers.length;
  await session.save();

  const report = await InterviewReport.findOneAndUpdate(
    { sessionId: session._id },
    { userId, sessionId: session._id, ...reportPayload },
    { new: true, upsert: true }
  );

  await UserActivity.create({
    userId,
    action: "Mock Interview Completed",
    details: `${session.targetRole} (${session.interviewType}) — Overall ${report.overallScore}%`,
  });

  return { report, answers, questions };
}

export async function listInterviewSessions(req, res, next) {
  try {
    const [sessions, resumes] = await Promise.all([
      InterviewSession.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(15),
      Resume.find({ userId: req.user._id })
        .select("_id filename versionLabel createdAt")
        .sort({ createdAt: -1 })
        .limit(10),
    ]);
    return res.json({ sessions, resumes });
  } catch (err) {
    next(err);
  }
}

export async function startInterview(req, res, next) {
  try {
    const targetRole = req.body.targetRole || req.user.targetRole || "Full Stack Developer";
    const experienceLevel = req.body.experienceLevel || "Fresher";
    const interviewType = req.body.interviewType || "Complete Mock Interview";
    const difficulty = req.body.difficulty || "Medium";
    const durationMinutes = Number(req.body.durationMinutes || 30);
    const targetCompany = req.body.targetCompany || "General Tech";
    const jobDescription = (req.body.jobDescription || "").trim();
    const resumeId = req.body.resumeId || null;

    const stagePlan = getStagePlan(interviewType);
    const firstStage = stagePlan[0] || "Introduction";

    const session = await InterviewSession.create({
      userId: req.user._id,
      category: interviewType,
      targetRole,
      experienceLevel,
      interviewType,
      difficulty,
      currentDifficulty: difficulty,
      durationMinutes: [15, 30, 45, 60].includes(durationMinutes) ? durationMinutes : 30,
      targetCompany,
      resumeId,
      jobDescription,
      stagePlan,
      currentStage: firstStage,
      startTime: new Date(),
      status: "in_progress",
    });

    const intro = buildIntroQuestion({ targetRole, experienceLevel, targetCompany });
    const firstQ = await InterviewQuestion.create({
      userId: req.user._id,
      sessionId: session._id,
      sequenceNumber: 1,
      ...intro,
    });

    return res.status(201).json({
      sessionId: session._id,
      interviewer: INTERVIEWER_PERSONA,
      session: {
        _id: session._id,
        targetRole,
        experienceLevel,
        interviewType,
        difficulty,
        durationMinutes: session.durationMinutes,
        stagePlan,
        currentStage: firstStage,
        startTime: session.startTime,
        status: session.status,
      },
      currentQuestion: sanitizeQuestion(firstQ),
      progress: {
        stageIndex: 1,
        totalStages: stagePlan.length - 1,
        questionsAnswered: 0,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getInterviewSession(req, res, next) {
  try {
    const session = await InterviewSession.findOne({
      _id: req.params.sessionId,
      userId: req.user._id,
    });
    if (!session) return res.status(404).json({ message: "Interview session not found." });

    const [questions, answers] = await Promise.all([
      InterviewQuestion.find({ sessionId: session._id }).sort({ sequenceNumber: 1 }),
      InterviewAnswer.find({ sessionId: session._id }).sort({ createdAt: 1 }),
    ]);

    const answeredIds = new Set(answers.map((a) => String(a.questionId)));
    const currentQ = questions.find((q) => !answeredIds.has(String(q._id))) || questions[questions.length - 1];

    const transcript = [];
    for (const q of questions) {
      transcript.push({ role: "interviewer", text: q.question, stage: q.stage });
      const ans = answers.find((a) => String(a.questionId) === String(q._id));
      if (ans) {
        transcript.push({ role: "candidate", text: ans.userAnswer });
      }
    }

    const stageIdx = Math.max(1, (session.stagePlan || []).indexOf(session.currentStage) + 1);

    return res.json({
      sessionId: session._id,
      interviewer: INTERVIEWER_PERSONA,
      session,
      currentQuestion: sanitizeQuestion(currentQ),
      transcript,
      progress: {
        stageIndex: stageIdx,
        totalStages: Math.max(1, (session.stagePlan?.length || 2) - 1),
        questionsAnswered: answers.length,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function submitInterviewAnswer(req, res, next) {
  try {
    const { sessionId } = req.params;
    const { questionId, userAnswer, audioTranscript } = req.body;

    const session = await InterviewSession.findOne({ _id: sessionId, userId: req.user._id });
    if (!session) return res.status(404).json({ message: "Interview session not found." });
    if (session.status === "completed") {
      return res.status(400).json({ message: "This interview session is already completed." });
    }

    const qDoc = questionId
      ? await InterviewQuestion.findOne({ _id: questionId, sessionId: session._id })
      : await InterviewQuestion.findOne({ sessionId: session._id }).sort({ sequenceNumber: -1 });

    if (!qDoc) return res.status(404).json({ message: "Interview question not found." });

    const criteriaType =
      qDoc.stage === "HR" || qDoc.stage === "Introduction"
        ? "hr"
        : qDoc.stage === "Resume-Based"
        ? "project"
        : "technical";

    const evalData = await callMlEvaluateAnswer({
      userAnswer: userAnswer || audioTranscript || "",
      idealAnswer: qDoc.idealAnswer || "",
      expectedConcepts: qDoc.expectedConcepts || [],
      criteriaType,
    });

    const band = evalData.rubric?.band || "partial";
    const feedback =
      band === "dont_know"
        ? "Candidate indicated unfamiliarity; moved forward professionally."
        : band === "strong"
        ? "Strong, accurate response covering key engineering concepts."
        : band === "partial"
        ? `Partially covered topic; missed: ${(evalData.missing_concepts || []).join(", ") || "depth"}.`
        : `Needs clearer conceptual foundation around ${(evalData.missing_concepts || []).slice(0, 3).join(", ") || qDoc.category}.`;

    await InterviewAnswer.create({
      userId: req.user._id,
      sessionId: session._id,
      questionId: qDoc._id,
      stage: qDoc.stage,
      question: qDoc.question,
      userAnswer: (userAnswer || audioTranscript || "").trim(),
      audioTranscript: audioTranscript || "",
      score: evalData.score,
      semanticScore: evalData.semantic_score,
      conceptCoveragePct: evalData.concept_coverage_pct,
      evaluation: {
        correctness: evalData.rubric?.correctness ?? evalData.score,
        depth: evalData.rubric?.depth ?? evalData.score,
        clarity: evalData.rubric?.clarity ?? evalData.score,
        relevance: evalData.rubric?.relevance ?? evalData.score,
        band,
        method: evalData.method || "lsa-svd",
      },
      matchedConcepts: evalData.matched_concepts || [],
      missingConcepts: evalData.missing_concepts || [],
      feedback,
      idealExplanation: qDoc.idealAnswer || "",
    });

    // Check timer expiration
    const elapsedMin = (Date.now() - new Date(session.startTime).getTime()) / 60000;
    const [askedQuestions, resumeDoc, skillProfile] = await Promise.all([
      InterviewQuestion.find({ sessionId: session._id }).sort({ sequenceNumber: 1 }),
      session.resumeId
        ? Resume.findOne({ _id: session.resumeId, userId: req.user._id })
        : Resume.findOne({ userId: req.user._id }).sort({ createdAt: -1 }),
      SkillProfile.findOne({ userId: req.user._id }).sort({ createdAt: -1 }),
    ]);

    if (elapsedMin >= session.durationMinutes) {
      const { report } = await finalizeSession(session, req.user._id);
      return res.json({
        status: "completed",
        transitionNote: "We are at the end of our scheduled time. Thank you for your responses!",
        report,
      });
    }

    const resumeContext = extractResumeContext(resumeDoc, skillProfile, session.jobDescription);
    const nextPlan = generateNextQuestion({
      session,
      resumeContext,
      askedQuestions,
      lastAnswerEval: evalData,
    });

    if (nextPlan.done || !nextPlan.questionObj) {
      const { report } = await finalizeSession(session, req.user._id);
      return res.json({
        status: "completed",
        transitionNote: "Thank you for your time today. That concludes our interview.",
        report,
      });
    }

    session.currentStage = nextPlan.nextStage;
    session.currentDifficulty = nextPlan.nextDifficulty;
    session.totalQuestions = askedQuestions.length + 1;
    await session.save();

    const nextQ = await InterviewQuestion.create({
      userId: req.user._id,
      sessionId: session._id,
      sequenceNumber: askedQuestions.length + 1,
      ...nextPlan.questionObj,
    });

    const stageIdx = Math.max(1, (session.stagePlan || []).indexOf(nextPlan.nextStage) + 1);

    return res.json({
      status: "in_progress",
      transitionNote: nextPlan.transitionNote,
      currentStage: nextPlan.nextStage,
      nextQuestion: sanitizeQuestion(nextQ),
      progress: {
        stageIndex: stageIdx,
        totalStages: Math.max(1, (session.stagePlan?.length || 2) - 1),
        questionsAnswered: askedQuestions.length,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function endInterviewSession(req, res, next) {
  try {
    const session = await InterviewSession.findOne({
      _id: req.params.sessionId,
      userId: req.user._id,
    });
    if (!session) return res.status(404).json({ message: "Interview session not found." });

    const { report } = await finalizeSession(session, req.user._id);
    return res.json({ status: "completed", report });
  } catch (err) {
    next(err);
  }
}

export async function getInterviewReport(req, res, next) {
  try {
    const session = await InterviewSession.findOne({
      _id: req.params.sessionId,
      userId: req.user._id,
    });
    if (!session) return res.status(404).json({ message: "Interview session not found." });

    let report = await InterviewReport.findOne({ sessionId: session._id });
    if (!report) {
      const finalized = await finalizeSession(session, req.user._id);
      report = finalized.report;
    }

    const answers = await InterviewAnswer.find({ sessionId: session._id }).sort({ createdAt: 1 });
    return res.json({ session, report, answers });
  } catch (err) {
    next(err);
  }
}
