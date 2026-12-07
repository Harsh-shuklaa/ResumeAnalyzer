import { Router } from "express";
import {
  listAssessmentResults,
  startAssessment,
  submitAssessment,
} from "../controllers/assessmentController.js";
import { protect } from "../middleware/auth.js";

const router = Router();
router.use(protect);

router.get("/results", listAssessmentResults);
router.post("/start", startAssessment);
router.post("/:assessmentId/submit", submitAssessment);

export default router;
