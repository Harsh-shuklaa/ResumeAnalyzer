import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    filename: { type: String, required: true },
    fileType: { type: String, enum: ["pdf", "docx", "text"], default: "pdf" },
    fileSizeBytes: { type: Number, default: 0 },
    versionLabel: { type: String, default: "v1" },
    rawText: { type: String, required: true },
    parsedData: {
      candidateName: { type: String, default: "" },
      emails: [String],
      phones: [String],
      linkedin: [String],
      github: [String],
      education: [String],
      certifications: [String],
      experienceYears: { type: Number, default: null },
      sectionsFound: [String],
    },
  },
  { timestamps: true }
);

export default mongoose.model("Resume", resumeSchema);
