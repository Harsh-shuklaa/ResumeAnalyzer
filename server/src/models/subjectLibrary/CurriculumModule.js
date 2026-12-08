import mongoose from "mongoose";
import { CURRICULUM_STATUSES } from "./Subject.js";

const curriculumModuleSchema = new mongoose.Schema(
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
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    sequence: { type: Number, required: true, min: 1 },
    estimatedMinutes: { type: Number, default: 120, min: 1 },
    status: { type: String, enum: CURRICULUM_STATUSES, default: "Draft" },
    isDeleted: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

curriculumModuleSchema.index({ phaseId: 1, sequence: 1 });

export default mongoose.model("CurriculumModule", curriculumModuleSchema);
