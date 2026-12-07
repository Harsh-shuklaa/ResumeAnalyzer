import { Router } from "express";
import { improveResumeWithAI } from "../controllers/aiController.js";
import { protect } from "../middleware/auth.js";

const router = Router();
router.use(protect);
router.post("/improve-resume", improveResumeWithAI);

export default router;
