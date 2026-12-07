import mongoose from "mongoose";

const interviewAnswerSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "InterviewSession",
      required: true,
      index: true,
    },
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "InterviewQuestion",
      default: null,
    },
    stage: { type: String, default: "Technical" },
    question: { type: String, required: true },
    userAnswer: { type: String, required: true },
    audioTranscript: { type: String, default: "" },
    score: { type: Number, required: true },
    semanticScore: { type: Number, default: 0 },
    conceptCoveragePct: { type: Number, default: 0 },
    evaluation: {
      correctness: { type: Number, default: 0 },
      depth: { type: Number, default: 0 },
      clarity: { type: Number, default: 0 },
      relevance: { type: Number, default: 0 },
      band: { type: String, enum: ["strong", "partial", "incorrect", "dont_know"], default: "partial" },
      method: { type: String, default: "lsa-svd" },
    },
    matchedConcepts: { type: [String], default: [] },
    missingConcepts: { type: [String], default: [] },
    feedback: { type: String, default: "" },
    idealExplanation: { type: String, default: "" },
  },
  { timestamps: true }
);

interviewAnswerSchema.index({ sessionId: 1, createdAt: 1 });

export default mongoose.model("InterviewAnswer", interviewAnswerSchema);
