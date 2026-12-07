import mongoose from "mongoose";

const interviewReportSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "InterviewSession",
      required: true,
      unique: true,
    },
    categoryScores: {
      technical: { type: Number, default: 0 },
      problemSolving: { type: Number, default: 0 },
      communication: { type: Number, default: 0 },
      projectUnderstanding: { type: Number, default: 0 },
      hr: { type: Number, default: 0 },
    },
    overallScore: { type: Number, default: 0 },
    questionsAnswered: { type: Number, default: 0 },
    strongAnswers: { type: Number, default: 0 },
    weakAnswers: { type: Number, default: 0 },
    incorrectAnswers: { type: Number, default: 0 },
    missingConcepts: { type: [String], default: [] },
    strengths: { type: [String], default: [] },
    weaknesses: { type: [String], default: [] },
    recommendedTopics: { type: [String], default: [] },
    improvementPlan: { type: [String], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model("InterviewReport", interviewReportSchema);
