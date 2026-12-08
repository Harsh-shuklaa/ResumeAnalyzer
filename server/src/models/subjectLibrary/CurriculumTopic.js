import mongoose from "mongoose";
import { CURRICULUM_STATUSES } from "./Subject.js";

const prerequisiteRefSchema = new mongoose.Schema(
  {
    topicId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CurriculumTopic",
      required: true,
    },
    type: { type: String, enum: ["required", "optional"], default: "required" },
    minCompletionPct: { type: Number, default: 70, min: 0, max: 100 },
    minAssessmentScore: { type: Number, default: 60, min: 0, max: 100 },
  },
  { _id: false }
);

const subtopicSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    sequence: { type: Number, default: 1 },
  },
  { _id: true }
);

const curriculumTopicSchema = new mongoose.Schema(
  {
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: true,
      index: true,
    },
    phaseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CurriculumPhase",
      required: true,
      index: true,
    },
    moduleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CurriculumModule",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, lowercase: true, trim: true, index: true },
    description: { type: String, default: "", trim: true },
    sequence: { type: Number, required: true, min: 1 },
    difficulty: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      default: "Intermediate",
    },
    estimatedMinutes: { type: Number, default: 45, min: 5 },
    subtopics: { type: [subtopicSchema], default: [] },
    prerequisites: { type: [prerequisiteRefSchema], default: [] },
    status: { type: String, enum: CURRICULUM_STATUSES, default: "Draft", index: true },
    isDeleted: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

curriculumTopicSchema.index({ subjectId: 1, slug: 1 }, { unique: true });
curriculumTopicSchema.index({ moduleId: 1, sequence: 1 });

export default mongoose.model("CurriculumTopic", curriculumTopicSchema);
