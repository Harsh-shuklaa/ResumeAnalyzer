import mongoose from "mongoose";

export const ACTIVITY_TYPES = [
  "Application Created",
  "Resume Submitted",
  "Status Changed",
  "Assessment Received",
  "Interview Scheduled",
  "Interview Completed",
  "Follow-up Sent",
  "Offer Received",
  "Rejection Received",
  "Note Added",
  "Custom",
];

const applicationActivitySchema = new mongoose.Schema(
  {
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "JobApplication",
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    activityType: {
      type: String,
      enum: ACTIVITY_TYPES,
      default: "Custom",
    },
    description: { type: String, required: true, trim: true, maxlength: 1000 },
    timestamp: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

applicationActivitySchema.index({ applicationId: 1, timestamp: -1 });

export default mongoose.model("ApplicationActivity", applicationActivitySchema);
