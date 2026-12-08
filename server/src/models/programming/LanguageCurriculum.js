import mongoose from "mongoose";

const lessonBlockSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    theory: { type: String, default: "" },
    dryRun: { type: String, default: "" },
    commonMistakes: { type: [String], default: [] },
    codeExample: { type: String, default: "" },
    expectedOutput: { type: String, default: "" },
  },
  { _id: false }
);

const problemLinkSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    difficulty: { type: String, enum: ["Easy", "Medium", "Hard"], default: "Easy" },
    platform: {
      type: String,
      enum: ["LeetCode", "GeeksforGeeks", "HackerRank"],
      default: "LeetCode",
    },
    url: { type: String, required: true },
  },
  { _id: false }
);

const quizItemSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    options: { type: [String], default: [] },
    correctIndex: { type: Number, default: 0 },
    explanation: { type: String, default: "" },
  },
  { _id: false }
);

const topicItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true },
    difficulty: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      default: "Beginner",
    },
    estimatedMinutes: { type: Number, default: 30 },
    subtopics: { type: [String], default: [] },
    keyConcept: { type: String, default: "" },
    codeExample: { type: String, default: "" },
    lessons: { type: [lessonBlockSchema], default: [] },
    problems: { type: [problemLinkSchema], default: [] },
    quiz: { type: [quizItemSchema], default: [] },
  },
  { _id: false }
);

const moduleItemSchema = new mongoose.Schema(
  {
    sequence: { type: Number, required: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    difficulty: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      default: "Beginner",
    },
    estimatedMinutes: { type: Number, default: 120 },
    topics: { type: [topicItemSchema], default: [] },
  },
  { _id: false }
);

const phaseItemSchema = new mongoose.Schema(
  {
    sequence: { type: Number, required: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    modules: { type: [moduleItemSchema], default: [] },
  },
  { _id: false }
);

const languageCurriculumSchema = new mongoose.Schema(
  {
    languageSlug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      index: true,
    },
    schemaVersion: { type: Number, default: 2 },
    phases: { type: [phaseItemSchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model("LanguageCurriculum", languageCurriculumSchema);
