import mongoose from "mongoose";

const learningModuleSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    roadmapId: { type: mongoose.Schema.Types.ObjectId, ref: "CareerRoadmap", required: true, index: true },
    phaseId: { type: mongoose.Schema.Types.ObjectId, ref: "RoadmapPhase", required: true, index: true },
    title: { type: String, required: true },
    skillTag: { type: String, default: "" },
    description: { type: String, default: "" },
    whyItMatters: { type: String, default: "" },
    sequence: { type: Number, required: true },
    difficulty: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      default: "Beginner",
    },
    estimatedMinutes: { type: Number, default: 60 },
    status: {
      type: String,
      enum: ["locked", "available", "in_progress", "completed", "needs_revision"],
      default: "available",
    },
    prerequisites: { type: [String], default: [] },
    concepts: { type: [String], default: [] },
    practicalTasks: { type: [String], default: [] },
    commonMistakes: { type: [String], default: [] },
    interviewQuestions: { type: [String], default: [] },
    completionCriteria: { type: [String], default: [] },
    isProjectModule: { type: Boolean, default: false },
    projectSpec: {
      objective: { type: String, default: "" },
      requiredTech: { type: [String], default: [] },
      milestones: { type: [String], default: [] },
      expectedFeatures: { type: [String], default: [] },
    },
    assessmentRequired: { type: Boolean, default: false },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

learningModuleSchema.index({ phaseId: 1, sequence: 1 });

export default mongoose.model("LearningModule", learningModuleSchema);
