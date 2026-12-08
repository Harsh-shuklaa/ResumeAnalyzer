import mongoose from "mongoose";

const topicContentSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    subject: { type: String, required: true, index: true },
    skillTag: { type: String, required: true },
    difficulty: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      default: "Beginner",
    },
    estimatedMinutes: { type: Number, default: 60 },
    prerequisites: { type: [String], default: [] },
    learningObjectives: { type: [String], default: [] },
    conceptExplanation: {
      summary: { type: String, default: "" },
      beginnerIntro: { type: String, default: "" },
      realWorldApps: { type: [String], default: [] },
      terminology: [{ term: String, definition: String }],
      commonMisconceptions: { type: [String], default: [] },
    },
    implementations: [
      {
        language: { type: String, default: "Java" },
        approachName: { type: String, default: "Optimal" },
        code: { type: String, default: "" },
        explanation: { type: String, default: "" },
        dryRun: { type: String, default: "" },
        timeComplexity: { type: String, default: "O(n)" },
        spaceComplexity: { type: String, default: "O(1)" },
      },
    ],
    assessmentQuestions: [
      {
        question: { type: String, required: true },
        options: { type: [String], required: true },
        correctIndex: { type: Number, required: true },
        explanation: { type: String, default: "" },
      },
    ],
    curriculumVersion: { type: Number, default: 1 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("TopicContent", topicContentSchema);
