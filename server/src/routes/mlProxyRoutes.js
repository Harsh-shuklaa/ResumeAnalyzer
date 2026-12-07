import { Router } from "express";
import axios from "axios";
import { protect } from "../middleware/auth.js";
import { uploadResume } from "../middleware/upload.js";

const router = Router();
const ML_URL = process.env.ML_SERVICE_URL || "http://127.0.0.1:8000";

router.use(protect);

router.get("/model-lab", async (req, res, next) => {
  try {
    const { data } = await axios.get(`${ML_URL}/api/model-lab`);
    return res.json(data);
  } catch (err) {
    next(err);
  }
});

router.post("/batch", uploadResume.array("resume_files", 15), async (req, res, next) => {
  try {
    const formData = new FormData();
    formData.append("job_description", req.body.job_description || "");
    for (const file of req.files || []) {
      const blob = new Blob([file.buffer], { type: file.mimetype || "application/pdf" });
      formData.append("resume_files", blob, file.originalname);
    }
    const { data } = await axios.post(`${ML_URL}/api/analyze/batch`, formData);
    return res.json(data);
  } catch (err) {
    next(err);
  }
});

router.post("/multi-jd", uploadResume.single("resume_file"), async (req, res, next) => {
  try {
    const formData = new FormData();
    formData.append("job_descriptions_json", req.body.job_descriptions_json || "[]");
    if (req.file) {
      const blob = new Blob([req.file.buffer], { type: req.file.mimetype || "application/pdf" });
      formData.append("resume_file", blob, req.file.originalname);
    } else if (req.body.resume_text) {
      formData.append("resume_text", req.body.resume_text);
    }
    const { data } = await axios.post(`${ML_URL}/api/analyze/multi-jd`, formData);
    return res.json(data);
  } catch (err) {
    next(err);
  }
});

export default router;
