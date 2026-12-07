import { Router } from "express";
import { getCareerDna, updateTargetRole } from "../controllers/dnaController.js";
import { protect } from "../middleware/auth.js";

const router = Router();
router.use(protect);
router.get("/", getCareerDna);
router.put("/target-role", updateTargetRole);

export default router;
