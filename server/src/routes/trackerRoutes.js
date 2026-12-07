import { Router } from "express";
import {
  addApplicationActivity,
  createTrackerApplication,
  deleteTrackerApplication,
  getTrackerApplicationById,
  getTrackerDashboard,
  listStatusHistory,
  listTrackerApplications,
  updateTrackerApplication,
  updateTrackerStatus,
} from "../controllers/trackerController.js";
import { protect } from "../middleware/auth.js";

const router = Router();
router.use(protect);

router.get("/dashboard", getTrackerDashboard);
router.get("/history", listStatusHistory);

router.get("/applications", listTrackerApplications);
router.post("/applications", createTrackerApplication);
router.get("/applications/:id", getTrackerApplicationById);
router.put("/applications/:id", updateTrackerApplication);
router.patch("/applications/:id/status", updateTrackerStatus);
router.post("/applications/:id/activities", addApplicationActivity);
router.delete("/applications/:id", deleteTrackerApplication);

export default router;
