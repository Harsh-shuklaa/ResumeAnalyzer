import mongoose from "mongoose";
import { CURRICULUM_STATUSES } from "./Subject.js";

export const QUESTION_CATEGORIES = [
  "Conceptual",
  "Coding",
  "Interview",
  "MCQ",
  "Practical",
  "Advanced",
];

const externalLinkSchema = new mongoose.Schema(
  {
    platform: {
      type: String,
      enum: ["LeetCode", "GeeksforGeeks", "HackerRank", "CodeStudio", "TUF", "Other"],
      required: true,
    },
    url: { type: String, required: true, trim: true },
    title: { type: String, default: "" },
    verificationStatus: {
      type: String,
      enum: ["Pending", "Verified", "Broken"],
      default: "Pending",
    },
  },
  { _id: false }
);

const testCaseSchema = new mongoose.Schema(
  {
    input: { type: String, default: "" },
    output: { type: String, default: "" },
    explanation: { type: String, default: "" },
  },
  { _id: false }
);

const questionSchema = new mongoose.Schema(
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
    subtopicId: { type: String, default: "" },
    subtopicTitle: { type: String, default: "", trim: true },
    category: {
      type: String,
      enum: QUESTION_CATEGORIES,
      default: "Coding",
      index: true,
    },
    title: { type: String, required: true, trim: true },
    problemStatement: { type: String, required: true, trim: true },
    difficulty: {
      type: String,
      enum: ["Beginner", "Easy", "Medium", "Hard", "Advanced"],
      default: "Medium",
      index: true,
    },
    learningObjective: { type: String, default: "" },
    prerequisites: { type: [String], default: [] },
    estimatedMinutes: { type: Number, default: 25, min: 1 },
    hints: { type: [String], default: [] },
    expectedApproach: { type: String, default: "" },
    solutionExplanation: { type: String, default: "" },
    complexity: {
      time: { type: String, default: "" },
      space: { type: String, default: "" },
    },
    testCases: { type: [testCaseSchema], default: [] },
    mcqOptions: { type: [String], default: [] },
    correctOptionIndex: { type: Number, default: null },
    externalLinks: { type: [externalLinkSchema], default: [] },
    status: { type: String, enum: CURRICULUM_STATUSES, default: "Draft", index: true },
    isDeleted: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

questionSchema.index({ topicId: 1, category: 1, difficulty: 1 });

export default mongoose.model("Question", questionSchema);
