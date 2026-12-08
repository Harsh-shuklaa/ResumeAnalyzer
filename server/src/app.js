import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import authRoutes from "./routes/authRoutes.js";
import resumeRoutes from "./routes/resumeRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import careerRoutes from "./routes/careerRoutes.js";
import mlProxyRoutes from "./routes/mlProxyRoutes.js";
import dnaRoutes from "./routes/dnaRoutes.js";
import interviewRoutes from "./routes/interviewRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import assessmentRoutes from "./routes/assessmentRoutes.js";
import adminCurriculumRoutes from "./routes/adminCurriculumRoutes.js";
import subjectLibraryRoutes from "./routes/subjectLibraryRoutes.js";
import programmingLanguageRoutes from "./routes/programmingLanguageRoutes.js";
import trackerRoutes from "./routes/trackerRoutes.js";
import { checkMlHealth } from "./services/mlClient.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(morgan("dev"));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use("/api", apiLimiter);

app.get("/api/health", async (req, res) => {
  const ml = await checkMlHealth();
  res.json({
    status: "ok",
    service: "SmartHire AI Node API",
    mlOnline: ml.mlOnline,
    semanticEngine: ml.semanticEngine,
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/resumes", resumeRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/career", careerRoutes);
app.use("/api/ml", mlProxyRoutes);
app.use("/api/dna", dnaRoutes);
app.use("/api/interviews", interviewRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/assessments", assessmentRoutes);
app.use("/api/admin/curriculum", adminCurriculumRoutes);
app.use("/api/languages", programmingLanguageRoutes);
app.use("/api", subjectLibraryRoutes);
app.use("/api/tracker", trackerRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
