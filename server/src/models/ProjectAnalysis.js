import mongoose from "mongoose";

const categoryScoreSchema = new mongoose.Schema(
  {
    category: { type: String, required: true },
    weight: { type: Number, required: true },
    score: { type: Number, default: null },
    status: { type: String, enum: ["evaluated", "not_evaluated"], default: "evaluated" },
    summary: { type: String, default: "" },
  },
  { _id: false }
);

const projectAnalysisSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    overallScore: { type: Number, required: true },
    projectStatus: {
      type: String,
      enum: ["Healthy", "Needs Improvement", "Critical"],
      default: "Needs Improvement",
    },
    categoryScores: { type: [categoryScoreSchema], default: [] },
    analysisStatus: {
      type: String,
      enum: ["pending", "running", "completed", "failed"],
      default: "completed",
    },
    analysisSummary: { type: String, default: "" },
    structure: { type: mongoose.Schema.Types.Mixed, default: {} },
    technologies: { type: mongoose.Schema.Types.Mixed, default: {} },
    readmeAnalysis: { type: mongoose.Schema.Types.Mixed, default: {} },
    codeQualityMetrics: { type: mongoose.Schema.Types.Mixed, default: {} },
    dependencyAnalysis: { type: mongoose.Schema.Types.Mixed, default: {} },
    strengths: { type: [String], default: [] },
    weaknesses: { type: [String], default: [] },
    recommendations: { type: [String], default: [] },
    stages: { type: [mongoose.Schema.Types.Mixed], default: [] },
    startedAt: { type: Date, default: Date.now },
    completedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

projectAnalysisSchema.index({ projectId: 1, createdAt: -1 });

export default mongoose.model("ProjectAnalysis", projectAnalysisSchema);
