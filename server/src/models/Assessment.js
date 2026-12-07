import mongoose from "mongoose";

const assessmentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    targetRole: { type: String, required: true },
    assessmentType: {
      type: String,
      enum: ["initial_readiness", "module_check", "skill_check"],
      default: "initial_readiness",
    },
    moduleId: { type: mongoose.Schema.Types.ObjectId, ref: "LearningModule", default: null },
    questions: [
      {
        questionId: String,
        topic: String,
        skillTag: String,
        difficulty: { type: String, enum: ["easy", "medium", "hard"], default: "medium" },
        type: { type: String, enum: ["mcq", "conceptual"], default: "mcq" },
        prompt: String,
        options: [String],
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model("Assessment", assessmentSchema);
