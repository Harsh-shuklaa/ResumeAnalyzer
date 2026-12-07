import { Router } from "express";
import {
  deleteUserResume,
  getResumeAnalysisById,
  listUserResumes,
  uploadAndAnalyzeResume,
} from "../controllers/resumeController.js";
import { protect } from "../middleware/auth.js";
import { uploadResume } from "../middleware/upload.js";

const router = Router();

router.use(protect);
router.post("/analyze", uploadResume.single("resume_file"), uploadAndAnalyzeResume);
router.get("/", listUserResumes);
router.get("/:id", getResumeAnalysisById);
router.delete("/:id", deleteUserResume);

export default router;
