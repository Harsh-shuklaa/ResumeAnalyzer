import mongoose from "mongoose";

const dailyScheduleSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    roadmapId: { type: mongoose.Schema.Types.ObjectId, ref: "CareerRoadmap", required: true, index: true },
    dayNumber: { type: Number, required: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    title: { type: String, default: "Daily Study Session" },
    tasks: [
      {
        taskId: { type: mongoose.Schema.Types.ObjectId, ref: "LearningTask" },
        title: { type: String, required: true },
        taskType: { type: String, default: "coding" },
        estimatedMinutes: { type: Number, default: 30 },
        completed: { type: Boolean, default: false },
      },
    ],
    totalMinutes: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["pending", "in_progress", "completed"],
      default: "pending",
    },
    recoveryApplied: { type: Boolean, default: false },
  },
  { timestamps: true }
);

dailyScheduleSchema.index({ userId: 1, roadmapId: 1, date: 1 });

export default mongoose.model("DailySchedule", dailyScheduleSchema);
