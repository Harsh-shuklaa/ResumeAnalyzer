import mongoose from "mongoose";

const problemItemSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    topicSlug: { type: String, required: true, index: true },
    title: { type: String, required: true },
    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      default: "Easy",
      index: true,
    },
    statement: { type: String, required: true },
    examples: [{ input: String, output: String, explanation: String }],
    constraints: { type: [String], default: [] },
    topicTags: { type: [String], default: [] },
    companyTags: { type: [String], default: [] },
    hints: { type: [String], default: [] },
    editorial: { type: String, default: "" },
    approaches: [
      {
        name: String,
        timeComplexity: String,
        spaceComplexity: String,
        summary: String,
        javaCode: String,
      },
    ],
    externalUrl: { type: String, default: "" },
    platform: { type: String, default: "LeetCode" },
    importance: {
      type: String,
      enum: ["Must Solve", "Important", "Additional Practice", "Advanced Challenge"],
      default: "Must Solve",
    },
    interviewRelevance: {
      type: String,
      enum: ["Fundamental", "Frequently Asked", "Standard Interview", "Advanced Interview"],
      default: "Frequently Asked",
    },
    resources: [
      {
        platform: { type: String },
        resourceType: {
          type: String,
          enum: ["practice", "theory", "video", "editorial", "documentation"],
          default: "practice",
        },
        url: { type: String },
        verificationStatus: {
          type: String,
          enum: ["verified", "bot_protected", "unverified", "broken"],
          default: "verified",
        },
        lastCheckedAt: { type: Date, default: Date.now },
      },
    ],
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("ProblemItem", problemItemSchema);
