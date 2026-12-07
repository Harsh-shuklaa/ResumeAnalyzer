import mongoose from "mongoose";

const learningProgressSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    roadmapId: { type: mongoose.Schema.Types.ObjectId, ref: "CareerRoadmap", required: true },
    completedTasks: { type: [String], default: [] },
    progressPct: { type: Number, default: 0 },
    streakDays: { type: Number, default: 0 },
    lastActivityDate: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("LearningProgress", learningProgressSchema);
