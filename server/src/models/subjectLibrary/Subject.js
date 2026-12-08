import mongoose from "mongoose";

export const CURRICULUM_STATUSES = [
  "Draft",
  "Under Review",
  "Verified",
  "Published",
  "Archived",
];

export const SUBJECT_CATEGORIES = [
  "Core Computer Science",
  "Programming Languages",
  "Development",
  "System Design",
  "Advanced",
  "Ecosystem",
];

export const ENTITY_TYPES = [
  "Programming Language",
  "Framework",
  "Library",
  "Runtime",
  "SDK",
  "Testing Framework",
  "Build Tool",
  "Package Manager",
  "ORM",
  "UI Toolkit",
  "API",
  "Compiler",
  "Compiler Tool",
  "Testing Tool",
  "Development Tool",
];

const subjectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    category: {
      type: String,
      enum: SUBJECT_CATEGORIES,
      default: "Core Computer Science",
      index: true,
    },
    entityType: {
      type: String,
      enum: ENTITY_TYPES,
      default: "Programming Language",
      index: true,
    },
    parentLanguageSlug: { type: String, default: "", lowercase: true, index: true },
    ecosystemCategory: { type: String, default: "", index: true },
    platformSupport: { type: String, default: "Cross-platform" },
    officialDocsUrl: { type: String, default: "" },
    description: { type: String, default: "", trim: true },
    primaryLanguage: { type: String, default: "Java" },
    status: {
      type: String,
      enum: CURRICULUM_STATUSES,
      default: "Draft",
      index: true,
    },
    currentVersion: { type: Number, default: 0 },
    isDeleted: { type: Boolean, default: false, index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

subjectSchema.index({ name: "text", description: "text" });

export default mongoose.model("Subject", subjectSchema);
