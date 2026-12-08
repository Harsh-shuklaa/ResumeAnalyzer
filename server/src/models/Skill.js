import mongoose from "mongoose";

const skillSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    skillName: { type: String, required: true, trim: true },
    category: { type: String, default: "Programming" },
    selfAssessedLevel: {
      type: String,
      enum: ["Not Started", "Beginner", "Intermediate", "Advanced"],
      default: "Not Started",
    },
    currentLevel: {
      type: String,
      enum: ["Not Started", "Beginner", "Intermediate", "Advanced", "Job Ready"],
      default: "Not Started",
    },
    verifiedLevel: {
      type: String,
      enum: ["Unverified", "Beginner", "Intermediate", "Advanced", "Job Ready"],
      default: "Unverified",
    },
    demonstratedLevel: {
      type: String,
      enum: ["Unverified", "Beginner", "Intermediate", "Advanced", "Job Ready"],
      default: "Unverified",
    },
    targetLevel: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced", "Job Ready"],
      default: "Intermediate",
    },
    assessmentScore: { type: Number, default: null }, // null if not yet assessed
    practiceCompletion: { type: Number, default: 0 }, // 0-100
    confidence: { type: Number, default: 0 }, // 0-100
    needsRevision: { type: Boolean, default: false },
    lastPracticedAt: { type: Date, default: null },
    evidence: [
      {
        source: { type: String }, // "assessment" | "module" | "project" | "resume" | "self"
        detail: { type: String },
        score: { type: Number },
        date: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

skillSchema.index({ userId: 1, skillName: 1 }, { unique: true });

export default mongoose.model("Skill", skillSchema);
