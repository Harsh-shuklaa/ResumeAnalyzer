import mongoose from "mongoose";

const projectIssueSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    analysisId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ProjectAnalysis",
      required: true,
      index: true,
    },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    category: { type: String, required: true },
    severity: {
      type: String,
      enum: ["Critical", "High", "Medium", "Low"],
      required: true,
      index: true,
    },
    title: { type: String, required: true },
    description: { type: String, required: true },
    whyItMatters: { type: String, default: "" },
    filePath: { type: String, default: "" },
    lineNumber: { type: Number, default: null },
    recommendation: { type: String, default: "" },
    confidence: { type: String, enum: ["High", "Medium", "Low"], default: "High" },
    detectionMethod: { type: String, default: "Static analysis" },
    status: { type: String, enum: ["open", "resolved"], default: "open", index: true },
  },
  { timestamps: true }
);

export default mongoose.model("ProjectIssue", projectIssueSchema);
