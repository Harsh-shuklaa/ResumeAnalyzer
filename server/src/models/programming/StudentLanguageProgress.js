import mongoose from "mongoose";

const studentLanguageProgressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    languageSlug: { type: String, required: true, lowercase: true, index: true },
    completedLessonsCount: { type: Number, default: 0 },
    completedTopicsCount: { type: Number, default: 0 },
    progressPct: { type: Number, default: 0, min: 0, max: 100 },
    streakDays: { type: Number, default: 0 },
    lastLessonSlug: { type: String, default: "" },
    lastAccessedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

studentLanguageProgressSchema.index({ userId: 1, languageSlug: 1 }, { unique: true });

export default mongoose.model("StudentLanguageProgress", studentLanguageProgressSchema);
