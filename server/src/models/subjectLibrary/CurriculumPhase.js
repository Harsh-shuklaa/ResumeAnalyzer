import mongoose from "mongoose";
import { CURRICULUM_STATUSES } from "./Subject.js";

const curriculumPhaseSchema = new mongoose.Schema(
  {
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    sequence: { type: Number, required: true, min: 1 },
    status: { type: String, enum: CURRICULUM_STATUSES, default: "Draft" },
    isDeleted: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

curriculumPhaseSchema.index({ subjectId: 1, sequence: 1 });

export default mongoose.model("CurriculumPhase", curriculumPhaseSchema);
