import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    sourceType: { type: String, enum: ["github", "zip"], required: true },
    repositoryUrl: { type: String, default: "" },
    owner: { type: String, default: "" },
    repoName: { type: String, default: "" },
    branch: { type: String, default: "" },
    availableBranches: { type: [String], default: [] },
    visibility: { type: String, enum: ["public", "private", "zip"], default: "public" },
    stars: { type: Number, default: 0 },
    forks: { type: Number, default: 0 },
    primaryLanguage: { type: String, default: "Unknown" },
    programmingLanguages: { type: [String], default: [] },
    technologies: { type: [String], default: [] },
    latestScore: { type: Number, default: 0 },
    latestStatus: {
      type: String,
      enum: ["Healthy", "Needs Improvement", "Critical"],
      default: "Needs Improvement",
    },
    lastAnalyzedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

projectSchema.index({ userId: 1, repositoryUrl: 1 });

export default mongoose.model("Project", projectSchema);
