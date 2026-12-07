import mongoose from "mongoose";

const roadmapPhaseSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    roadmapId: { type: mongoose.Schema.Types.ObjectId, ref: "CareerRoadmap", required: true, index: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    sequence: { type: Number, required: true },
    estimatedHours: { type: Number, default: 8 },
    estimatedDuration: { type: String, default: "1 week" },
    totalTasks: { type: Number, default: 0 },
    completedTasks: { type: Number, default: 0 },
    progress: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["locked", "available", "in_progress", "completed", "needs_revision"],
      default: "available",
    },
  },
  { timestamps: true }
);

roadmapPhaseSchema.index({ roadmapId: 1, sequence: 1 });

export default mongoose.model("RoadmapPhase", roadmapPhaseSchema);
