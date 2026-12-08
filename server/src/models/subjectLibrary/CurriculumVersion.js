import mongoose from "mongoose";

const curriculumVersionSchema = new mongoose.Schema(
  {
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: true,
      index: true,
    },
    versionNumber: { type: Number, required: true },
    releaseNotes: { type: String, default: "" },
    snapshot: { type: mongoose.Schema.Types.Mixed, required: true },
    publishedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    publishedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

curriculumVersionSchema.index({ subjectId: 1, versionNumber: -1 }, { unique: true });

export default mongoose.model("CurriculumVersion", curriculumVersionSchema);
