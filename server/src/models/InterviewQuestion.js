import mongoose from "mongoose";

const interviewQuestionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "InterviewSession",
      required: true,
      index: true,
    },
    stage: {
      type: String,
      enum: ["Introduction", "Resume-Based", "Technical", "Problem Solving", "HR", "Conclusion"],
      required: true,
    },
    question: { type: String, required: true },
    category: { type: String, required: true },
    difficulty: { type: String, enum: ["Easy", "Medium", "Hard"], default: "Medium" },
    questionType: {
      type: String,
      enum: ["primary", "follow_up", "clarification"],
      default: "primary",
    },
    expectedConcepts: { type: [String], default: [] },
    idealAnswer: { type: String, default: "" },
    sequenceNumber: { type: Number, required: true },
  },
  { timestamps: true }
);

interviewQuestionSchema.index({ sessionId: 1, sequenceNumber: 1 });

export default mongoose.model("InterviewQuestion", interviewQuestionSchema);
