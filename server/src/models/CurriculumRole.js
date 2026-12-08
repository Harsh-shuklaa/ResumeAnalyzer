import mongoose from "mongoose";

const curriculumRoleSchema = new mongoose.Schema(
  {
    roleKey: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    curriculumVersion: { type: Number, default: 1 },
    isPublished: { type: Boolean, default: true },
    phases: [
      {
        sequence: { type: Number, required: true },
        title: { type: String, required: true },
        description: { type: String, default: "" },
        prerequisites: { type: [String], default: [] },
        topicSlugs: { type: [String], default: [] },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model("CurriculumRole", curriculumRoleSchema);
