import { Router } from "express";
import {
  createApplication,
  getDashboardData,
  getRoadmap,
  listApplications,
  regenerateRoadmap,
  removeApplication,
  updateApplication,
  updateRoadmapProgress,
} from "../controllers/careerController.js";
import {
  generateRoadmapHandler,
  getCareerProfile,
  getRoadmapDashboard,
  getRoadmapHistory,
  saveCareerProfile,
  toggleLearningTask,
  updateModuleStatus,
} from "../controllers/careerRoadmapController.js";
import { protect } from "../middleware/auth.js";

const router = Router();
router.use(protect);

router.get("/dashboard", getDashboardData);
router.get("/roadmap", getRoadmap);
router.post("/roadmap/regenerate", regenerateRoadmap);
router.put("/roadmap/progress", updateRoadmapProgress);

// Career Roadmap Phase 1 routes
router.get("/profile", getCareerProfile);
router.post("/profile", saveCareerProfile);
router.get("/roadmap/dashboard", getRoadmapDashboard);
router.post("/roadmap/generate", generateRoadmapHandler);
router.patch("/modules/:moduleId/status", updateModuleStatus);
router.patch("/tasks/:taskId/toggle", toggleLearningTask);
router.get("/roadmap/history", getRoadmapHistory);

router.get("/applications", listApplications);
router.post("/applications", createApplication);
router.patch("/applications/:id", updateApplication);
router.delete("/applications/:id", removeApplication);

export default router;
