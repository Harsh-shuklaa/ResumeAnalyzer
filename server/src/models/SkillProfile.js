import mongoose from "mongoose";

const skillProfileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    resumeId: { type: mongoose.Schema.Types.ObjectId, ref: "Resume", required: true },
    technicalSkills: [String],
    softSkills: [String],
    needsImprovement: [String],
  },
  { timestamps: true }
);

export default mongoose.model("SkillProfile", skillProfileSchema);
