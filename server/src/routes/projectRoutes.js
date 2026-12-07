import { Router } from "express";
import {
  analyzeGithubProject,
  analyzeZipProject,
  deleteProject,
  getAnalysisById,
  getProjectDashboard,
  getProjectDetail,
  toggleIssueStatus,
} from "../controllers/projectController.js";
import { protect } from "../middleware/auth.js";
import { uploadProjectZip } from "../middleware/upload.js";

const router = Router();
router.use(protect);

router.get("/", getProjectDashboard);
router.post("/analyze", analyzeGithubProject);
router.post("/analyze-github", analyzeGithubProject);
router.post("/analyze-zip", uploadProjectZip.single("project_zip"), analyzeZipProject);
router.get("/analyses/:analysisId", getAnalysisById);
router.patch("/issues/:issueId", toggleIssueStatus);
router.get("/:projectId", getProjectDetail);
router.delete("/:projectId", deleteProject);

export default router;
