import mongoose from "mongoose";

const userActivitySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    action: { type: String, required: true },
    details: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("UserActivity", userActivitySchema);
