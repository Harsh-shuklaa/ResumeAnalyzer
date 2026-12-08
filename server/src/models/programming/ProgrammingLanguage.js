import mongoose from "mongoose";

const programmingLanguageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    shortCode: { type: String, required: true, trim: true },
    tagline: { type: String, default: "" },
    description: { type: String, required: true },
    difficulty: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      default: "Beginner",
      index: true,
    },
    levels: {
      type: [String],
      default: ["Beginner", "Intermediate", "Advanced"],
    },
    isPopular: { type: Boolean, default: false, index: true },
    modulesCount: { type: Number, default: 0 },
    lessonsCount: { type: Number, default: 0 },
    estimatedHours: { type: Number, default: 40 },
    officialDocsUrl: { type: String, default: "" },
    sequence: { type: Number, default: 1 },
    status: {
      type: String,
      enum: ["Draft", "Published", "Archived"],
      default: "Published",
      index: true,
    },
  },
  { timestamps: true }
);

programmingLanguageSchema.index({ name: "text", tagline: "text", description: "text" });

export default mongoose.model("ProgrammingLanguage", programmingLanguageSchema);
