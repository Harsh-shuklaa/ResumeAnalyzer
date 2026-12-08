import mongoose from "mongoose";

const careerProfileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    targetRole: { type: String, default: "Full Stack Developer" },
    customTargetRole: { type: String, default: "" },
    primaryDomain: { type: String, default: "" },
    secondaryDomain: { type: String, default: "" },
    experienceLevel: { type: String, default: "Entry Level" },

    // Career Profile Setup Wizard fields
    education: {
      level: {
        type: String,
        enum: ["10th", "12th", "Diploma", "BCA", "B.Tech", "MCA", "Other", ""],
        default: "",
      },
      field: { type: String, default: "" },
      institution: { type: String, default: "" },
      graduationYear: { type: String, default: "" },
    },
    careerStatus: {
      type: String,
      enum: ["Student", "Fresher", "Intern", "Working Professional", "Career Switcher", ""],
      default: "",
    },
    selfAssessedSkills: [
      {
        skillName: { type: String, required: true },
        category: { type: String, default: "Programming" },
        selfLevel: {
          type: String,
          enum: ["Beginner", "Intermediate", "Advanced"],
          default: "Beginner",
        },
      },
    ],
    learningPreferences: {
      dailyHours: { type: Number, default: 2, min: 0.5, max: 16 },
      preferredDays: {
        type: [String],
        default: ["Mon", "Tue", "Wed", "Thu", "Fri"],
      },
      targetMonths: { type: Number, default: 3, min: 1, max: 24 },
      targetDays: { type: Number, default: 90, min: 7, max: 365 },
      preferredLanguage: {
        type: String,
        enum: ["Java", "Python", "JavaScript", "C++", ""],
        default: "Java",
      },
      learningStyle: {
        type: String,
        enum: ["Hands-on Projects", "Video & Guided", "Reading & Docs", "Mixed", ""],
        default: "Mixed",
      },
      preferredDifficulty: {
        type: String,
        enum: ["Beginner-Friendly", "Balanced", "Challenging", ""],
        default: "Balanced",
      },
    },
    careerPreferences: {
      targetIndustry: { type: String, default: "Product Tech" },
      targetCompanies: { type: [String], default: [] },
      preferredStack: { type: [String], default: [] },
      careerObjectives: { type: String, default: "" },
    },
    additionalInfo: {
      existingProjects: { type: [String], default: [] },
      internshipExperience: { type: String, default: "" },
      certifications: { type: [String], default: [] },
      githubUrl: { type: String, default: "" },
      portfolioUrl: { type: String, default: "" },
      resumeId: { type: mongoose.Schema.Types.ObjectId, ref: "Resume", default: null },
    },
    setupCompleted: { type: Boolean, default: false },
    knowledgeProfile: {
      strongTopics: { type: [String], default: [] },
      weakTopics: { type: [String], default: [] },
      unknownTopics: { type: [String], default: [] },
      revisionTopics: { type: [String], default: [] },
      confidenceScore: { type: Number, default: 0 },
      lastAssessedAt: { type: Date, default: null },
    },

    // Legacy / Career DNA fields (preserved for compatibility)
    strongestSkills: [String],
    weakestSkills: [String],
    skillProficiency: [
      {
        skill: String,
        category: String,
        level: Number,
      },
    ],
    realityCheck: [
      {
        area: String,
        status: String,
        score: Number,
        evidence: String,
        recommendation: String,
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model("CareerProfile", careerProfileSchema);
