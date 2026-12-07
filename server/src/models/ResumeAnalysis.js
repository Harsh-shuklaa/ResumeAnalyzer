import mongoose from "mongoose";

const resumeAnalysisSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    resumeId: { type: mongoose.Schema.Types.ObjectId, ref: "Resume", required: true },
    overallScore: { type: Number, required: true },
    atsScore: { type: Number, required: true },
    skillsScore: { type: Number, default: 0 },
    keywordsScore: { type: Number, default: 0 },
    formattingScore: { type: Number, default: 0 },
    atsBreakdown: { type: mongoose.Schema.Types.Mixed, default: {} },
    predictedRoles: [{ category: String, confidence: Number }],
    strengths: [String],
    weaknesses: [String],
    suggestions: [String],
    actionPlan: [mongoose.Schema.Types.Mixed],
    fullReport: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export default mongoose.model("ResumeAnalysis", resumeAnalysisSchema);
