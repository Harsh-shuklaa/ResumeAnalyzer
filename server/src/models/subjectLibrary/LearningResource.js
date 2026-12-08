import mongoose from "mongoose";
import { CURRICULUM_STATUSES } from "./Subject.js";

const learningResourceSchema = new mongoose.Schema(
  {
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: true,
      index: true,
    },
    topicId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CurriculumTopic",
      required: true,
      index: true,
    },
    lessonId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Lesson",
      default: null,
    },
    title: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    platform: {
      type: String,
      enum: [
        "LeetCode",
        "GeeksforGeeks",
        "HackerRank",
        "CodeStudio",
        "TUF",
        "Official Docs",
        "YouTube",
        "GitHub",
        "Other",
      ],
      default: "Other",
    },
    resourceType: {
      type: String,
      enum: [
        "Official Documentation",
        "Video Tutorial",
        "Article",
        "Coding Problem",
        "GitHub Repository",
        "Practice Platform",
        "Reference Notes",
      ],
      default: "Article",
    },
    language: { type: String, default: "English" },
    difficulty: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      default: "Intermediate",
    },
    verificationStatus: {
      type: String,
      enum: ["Pending", "Verified", "Broken"],
      default: "Pending",
      index: true,
    },
    brokenReportReason: { type: String, default: "" },
    lastVerifiedAt: { type: Date, default: null },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    status: { type: String, enum: CURRICULUM_STATUSES, default: "Draft", index: true },
    isDeleted: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

learningResourceSchema.index({ topicId: 1, verificationStatus: 1 });

export default mongoose.model("LearningResource", learningResourceSchema);
