import mongoose from "mongoose";
import { APPLICATION_STATUSES } from "./JobApplication.js";

const applicationStatusHistorySchema = new mongoose.Schema(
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
    previousStatus: { type: String, default: "" },
    newStatus: {
      type: String,
      enum: APPLICATION_STATUSES,
      required: true,
    },
    changedAt: { type: Date, default: Date.now, index: true },
    notes: { type: String, default: "", trim: true },
  },
  { timestamps: true }
);

applicationStatusHistorySchema.index({ applicationId: 1, changedAt: -1 });

export default mongoose.model("ApplicationStatusHistory", applicationStatusHistorySchema);
