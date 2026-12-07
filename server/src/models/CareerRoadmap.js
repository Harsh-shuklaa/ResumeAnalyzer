import mongoose from "mongoose";

const careerRoadmapSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    targetRole: { type: String, required: true },
    experienceLevel: { type: String, default: "Entry Level" },
    roadmapVersion: { type: Number, default: 1 },
    status: {
      type: String,
      enum: ["active", "archived", "completed"],
      default: "active",
      index: true,
    },
    overallProgress: { type: Number, default: 0 },
    estimatedWorkloadHours: { type: Number, default: 0 },
    estimatedDays: { type: Number, default: 30 },
    phasesCount: { type: Number, default: 0 },
    missingSkills: [String],
    generationMetadata: {
      basedOnAssessmentId: { type: mongoose.Schema.Types.ObjectId, ref: "AssessmentResult", default: null },
      dailyHours: { type: Number, default: 2 },
      targetMonths: { type: Number, default: 3 },
      adaptedFromSkills: { type: [String], default: [] },
      skippedMasteredTopics: { type: [String], default: [] },
    },
    // Legacy weeks array preserved for backward compatibility
    weeks: [
      {
        week: String,
        title: String,
        tasks: [String],
        assignment: { type: String, default: "" },
        estimatedHours: { type: Number, default: 6 },
      },
    ],
  },
  { timestamps: true }
);

careerRoadmapSchema.index({ userId: 1, status: 1, createdAt: -1 });

export default mongoose.model("CareerRoadmap", careerRoadmapSchema);
