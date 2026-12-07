import mongoose from "mongoose";

const learningTaskSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    roadmapId: { type: mongoose.Schema.Types.ObjectId, ref: "CareerRoadmap", required: true, index: true },
    phaseId: { type: mongoose.Schema.Types.ObjectId, ref: "RoadmapPhase", default: null },
    moduleId: { type: mongoose.Schema.Types.ObjectId, ref: "LearningModule", default: null },
    week: { type: String, default: "Phase 1" },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    taskType: {
      type: String,
      enum: ["daily", "assignment", "assessment", "project", "revision", "coding"],
      default: "daily",
    },
    scheduledDate: { type: String, default: "" }, // YYYY-MM-DD
    estimatedMinutes: { type: Number, default: 30 },
    priority: { type: String, enum: ["high", "medium", "low"], default: "medium" },
    status: {
      type: String,
      enum: ["pending", "in_progress", "completed", "skipped"],
      default: "pending",
    },
    completed: { type: Boolean, default: false },
    completedAt: { type: Date, default: null },
    practiceUrl: { type: String, default: "" },
    studyUrl: { type: String, default: "" },
    platform: { type: String, default: "" },
    difficulty: { type: String, enum: ["Beginner", "Intermediate", "Advanced"], default: "Intermediate" },
    source: { type: String, enum: ["roadmap", "adaptive", "user"], default: "roadmap" },
  },
  { timestamps: true }
);

learningTaskSchema.index({ userId: 1, roadmapId: 1, scheduledDate: 1 });

export default mongoose.model("LearningTask", learningTaskSchema);
