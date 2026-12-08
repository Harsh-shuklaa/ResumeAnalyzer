import mongoose from "mongoose";
import { CURRICULUM_STATUSES } from "./Subject.js";

const codeExampleSchema = new mongoose.Schema(
  {
    language: { type: String, default: "Java" },
    title: { type: String, default: "Implementation" },
    code: { type: String, default: "" },
    explanation: { type: String, default: "" },
  },
  { _id: false }
);

const lessonSchema = new mongoose.Schema(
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
    subtopicTitle: { type: String, default: "", trim: true },
    title: { type: String, required: true, trim: true },
    shortDescription: { type: String, default: "", trim: true },
    learningObjectives: { type: [String], default: [] },
    detailedTheory: { type: String, default: "" },
    conceptExplanation: { type: String, default: "" },
    codeExamples: { type: [codeExampleSchema], default: [] },
    dryRun: { type: String, default: "" },
    commonMistakes: { type: [String], default: [] },
    realWorldApplications: { type: [String], default: [] },
    estimatedMinutes: { type: Number, default: 25, min: 1 },
    difficulty: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      default: "Intermediate",
    },
    sequence: { type: Number, default: 1 },
    status: { type: String, enum: CURRICULUM_STATUSES, default: "Draft", index: true },
    isDeleted: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

lessonSchema.index({ topicId: 1, sequence: 1 });

export default mongoose.model("Lesson", lessonSchema);
