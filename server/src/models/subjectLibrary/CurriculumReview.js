import mongoose from "mongoose";

const curriculumReviewSchema = new mongoose.Schema(
  {
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: true,
      index: true,
    },
    targetType: {
      type: String,
      enum: ["Subject", "Topic", "Lesson", "Question", "Resource"],
      default: "Subject",
    },
    targetId: { type: mongoose.Schema.Types.ObjectId, required: true },
    action: {
      type: String,
      enum: ["SubmitReview", "Verify", "Publish", "Archive", "Reject"],
      required: true,
    },
    notes: { type: String, default: "" },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

curriculumReviewSchema.index({ subjectId: 1, createdAt: -1 });

export default mongoose.model("CurriculumReview", curriculumReviewSchema);
