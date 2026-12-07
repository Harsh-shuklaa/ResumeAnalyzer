import mongoose from "mongoose";

const roadmapTaskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    priority: { type: Number, enum: [1, 2, 3], default: 2 },
    category: { type: String, default: "Code Quality" },
    description: { type: String, default: "" },
    difficulty: { type: String, enum: ["Easy", "Medium", "Hard"], default: "Medium" },
    learningResources: { type: [String], default: [] },
    completed: { type: Boolean, default: false },
  },
  { _id: true }
);

const projectRoadmapSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    tasks: { type: [roadmapTaskSchema], default: [] },
    completionPercentage: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("ProjectRoadmap", projectRoadmapSchema);
