import mongoose from "mongoose";

const projectReportSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    repoUrl: { type: String, required: true },
    repoName: { type: String, required: true },
    owner: { type: String, required: true },
    primaryLanguage: { type: String, default: "Unknown" },
    languages: { type: mongoose.Schema.Types.Mixed, default: {} },
    stars: { type: Number, default: 0 },
    qualityScore: { type: Number, required: true },
    checks: {
      hasReadme: Boolean,
      readmeLength: Number,
      hasTests: Boolean,
      hasDependencyFile: Boolean,
      hasEnvExample: Boolean,
      hasModularSrc: Boolean,
      hasErrorHandlingHints: Boolean,
    },
    strengths: [String],
    weaknesses: [String],
    recommendations: [String],
    disclaimer: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("ProjectReport", projectReportSchema);
