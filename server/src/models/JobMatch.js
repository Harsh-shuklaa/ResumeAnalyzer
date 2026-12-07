import mongoose from "mongoose";

const jobMatchSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    resumeId: { type: mongoose.Schema.Types.ObjectId, ref: "Resume", required: true },
    jobDescriptionId: { type: mongoose.Schema.Types.ObjectId, ref: "JobDescription", required: true },
    overallMatchScore: { type: Number, required: true },
    semanticScore: { type: Number, default: 0 },
    tfidfScore: { type: Number, default: 0 },
    skillMatchScore: { type: Number, default: 0 },
    matchedSkills: [String],
    missingSkills: [String],
    partiallyMatchedSkills: [String],
    explanation: { type: String, default: "" },
    recommendations: [String],
  },
  { timestamps: true }
);

export default mongoose.model("JobMatch", jobMatchSchema);
