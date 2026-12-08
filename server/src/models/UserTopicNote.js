import mongoose from "mongoose";

const userTopicNoteSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    topicSlug: { type: String, required: true, index: true },
    bookmarked: { type: Boolean, default: false },
    importantConcepts: { type: [String], default: [] },
    notes: { type: String, default: "" },
    flaggedProblems: { type: [String], default: [] },
    needsRevision: { type: Boolean, default: false },
    nextRevisionAt: { type: Date, default: null },
    lastTopicScore: { type: Number, default: null },
    topicAttempts: { type: Number, default: 0 },
    masteryScore: { type: Number, default: 0 },
    masteryLevel: {
      type: String,
      enum: ["Beginner", "Developing", "Intermediate", "Strong", "Advanced"],
      default: "Beginner",
    },
    revisionStage: { type: Number, default: 0, min: 0, max: 5 },
    lastReviewedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

userTopicNoteSchema.index({ userId: 1, topicSlug: 1 }, { unique: true });

export default mongoose.model("UserTopicNote", userTopicNoteSchema);
