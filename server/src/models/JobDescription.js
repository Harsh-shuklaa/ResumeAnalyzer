import mongoose from "mongoose";

const jobDescriptionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true },
    company: { type: String, default: "", trim: true },
    rawText: { type: String, required: true },
    requiredSkills: [String],
    preferredSkills: [String],
  },
  { timestamps: true }
);

export default mongoose.model("JobDescription", jobDescriptionSchema);
