import mongoose from "mongoose";

const assessmentResultSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    assessmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Assessment", required: true },
    targetRole: { type: String, required: true },
    assessmentType: {
      type: String,
      enum: ["initial_readiness", "module_check", "skill_check"],
      default: "initial_readiness",
    },
    scorePct: { type: Number, required: true },
    correctCount: { type: Number, required: true },
    totalQuestions: { type: Number, required: true },
    topicBreakdown: [
      {
        topic: String,
        scorePct: Number,
        correct: Number,
        total: Number,
      },
    ],
    strongTopics: { type: [String], default: [] },
    weakTopics: { type: [String], default: [] },
    unknownTopics: { type: [String], default: [] },
    revisionTopics: { type: [String], default: [] },
    selfVsVerified: [
      {
        skill: String,
        selfLevel: String,
        verifiedLevel: String,
        scorePct: Number,
        gapStatus: String, // "Aligned" | "Overestimated" | "Underestimated" | "Unassessed"
      },
    ],
    skillConfidence: { type: Number, default: 0 },
    weakAreas: [String],
    recommendations: [String],
  },
  { timestamps: true }
);

export default mongoose.model("AssessmentResult", assessmentResultSchema);
