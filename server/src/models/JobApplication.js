import mongoose from "mongoose";

export const APPLICATION_STATUSES = [
  "Interested",
  "Applied",
  "Under Review",
  "Assessment",
  "Interview Scheduled",
  "Interview Completed",
  "Offer Received",
  "Rejected",
  "Withdrawn",
];

export const WORK_MODES = ["Remote", "Hybrid", "On-site"];
export const EMPLOYMENT_TYPES = ["Full-time", "Internship", "Contract"];
export const APPLICATION_SOURCES = [
  "LinkedIn",
  "Naukri",
  "Indeed",
  "Company Website",
  "Referral",
  "College Placement",
  "Other",
];

const jobApplicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    companyName: { type: String, required: true, trim: true, maxlength: 160 },
    jobTitle: { type: String, required: true, trim: true, maxlength: 180 },
    jobDescription: { type: String, default: "", trim: true },
    location: { type: String, default: "", trim: true, maxlength: 140 },
    workMode: { type: String, enum: WORK_MODES, default: "Hybrid" },
    employmentType: { type: String, enum: EMPLOYMENT_TYPES, default: "Full-time" },
    experienceRequired: { type: String, default: "", trim: true, maxlength: 80 },
    salaryRange: { type: String, default: "", trim: true, maxlength: 100 },
    jobUrl: { type: String, default: "", trim: true, maxlength: 500 },
    applicationDate: { type: Date, default: Date.now, index: true },
    deadline: { type: Date, default: null },
    source: { type: String, enum: APPLICATION_SOURCES, default: "LinkedIn" },
    resumeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resume",
      default: null,
    },
    resumeVersion: { type: String, default: "" },
    coverLetter: { type: String, default: "" },
    recruiterDetails: {
      name: { type: String, default: "", trim: true, maxlength: 120 },
      email: { type: String, default: "", trim: true, maxlength: 160 },
    },
    currentStatus: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: "Applied",
      index: true,
    },
    matchScore: { type: Number, min: 0, max: 100, default: null },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

jobApplicationSchema.index({ userId: 1, currentStatus: 1, applicationDate: -1 });
jobApplicationSchema.index({ userId: 1, companyName: 1, jobTitle: 1 });

export default mongoose.model("JobApplication", jobApplicationSchema);
