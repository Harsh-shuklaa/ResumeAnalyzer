import mongoose from "mongoose";

const interviewSessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    category: { type: String, required: true },
    targetRole: { type: String, default: "Full Stack Developer" },
    experienceLevel: {
      type: String,
      enum: ["Fresher", "0-1 Years", "1-3 Years"],
      default: "Fresher",
    },
    interviewType: {
      type: String,
      enum: [
        "Technical Interview",
        "HR Interview",
        "DSA Interview",
        "Project-Based Interview",
        "Complete Mock Interview",
      ],
      default: "Complete Mock Interview",
    },
    difficulty: { type: String, enum: ["Easy", "Medium", "Hard"], default: "Medium" },
    currentDifficulty: { type: String, enum: ["Easy", "Medium", "Hard"], default: "Medium" },
    durationMinutes: { type: Number, enum: [15, 30, 45, 60], default: 30 },
    targetCompany: { type: String, default: "General Tech" },
    resumeId: { type: mongoose.Schema.Types.ObjectId, ref: "Resume", default: null },
    jobDescription: { type: String, default: "" },
    stagePlan: { type: [String], default: [] },
    currentStage: {
      type: String,
      enum: ["Introduction", "Resume-Based", "Technical", "Problem Solving", "HR", "Conclusion"],
      default: "Introduction",
    },
    totalQuestions: { type: Number, default: 0 },
    averageScore: { type: Number, default: 0 },
    overallScore: { type: Number, default: 0 },
    startTime: { type: Date, default: Date.now },
    endTime: { type: Date, default: null },
    status: { type: String, enum: ["in_progress", "completed"], default: "in_progress", index: true },
  },
  { timestamps: true }
);

interviewSessionSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model("InterviewSession", interviewSessionSchema);
