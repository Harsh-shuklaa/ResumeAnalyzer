import mongoose from "mongoose";

const learningActivitySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    activityType: {
      type: String,
      enum: [
        "profile_setup",
        "assessment_completed",
        "roadmap_generated",
        "module_started",
        "module_completed",
        "task_completed",
        "project_analyzed",
        "coding_practice",
        "mentor_session",
      ],
      required: true,
    },
    relatedModuleId: { type: mongoose.Schema.Types.ObjectId, ref: "LearningModule", default: null },
    relatedSkill: { type: String, default: "" },
    durationMinutes: { type: Number, default: 0 },
    details: { type: String, default: "" },
    timestamp: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

export default mongoose.model("LearningActivity", learningActivitySchema);
