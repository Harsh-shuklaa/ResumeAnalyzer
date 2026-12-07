import { Router } from "express";
import { getSkillGapSummary, listJobMatches, matchJob } from "../controllers/jobController.js";
import { protect } from "../middleware/auth.js";
import { uploadResume } from "../middleware/upload.js";

const router = Router();

router.use(protect);
router.post("/match", uploadResume.single("resume_file"), matchJob);
router.get("/matches", listJobMatches);
router.get("/skills-gap", getSkillGapSummary);

export default router;
