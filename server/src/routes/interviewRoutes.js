import { Router } from "express";
import {
  endInterviewSession,
  getInterviewReport,
  getInterviewSession,
  listInterviewSessions,
  startInterview,
  submitInterviewAnswer,
} from "../controllers/interviewController.js";
import { protect } from "../middleware/auth.js";

const router = Router();
router.use(protect);

router.get("/sessions", listInterviewSessions);
router.post("/start", startInterview);
router.get("/:sessionId", getInterviewSession);
router.post("/:sessionId/answer", submitInterviewAnswer);
router.post("/:sessionId/end", endInterviewSession);
router.get("/:sessionId/report", getInterviewReport);

export default router;
