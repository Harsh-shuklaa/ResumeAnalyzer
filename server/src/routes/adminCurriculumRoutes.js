import { Router } from "express";
import {
  listAdminCurriculum,
  toggleTopicPublish,
  upsertAdminProblem,
  upsertAdminRole,
  upsertAdminTopic,
} from "../controllers/adminCurriculumController.js";
import { protect, requireAdmin } from "../middleware/auth.js";

const router = Router();
router.use(protect, requireAdmin);

router.get("/", listAdminCurriculum);
router.post("/topics", upsertAdminTopic);
router.patch("/topics/:slug/publish", toggleTopicPublish);
router.post("/problems", upsertAdminProblem);
router.post("/roles", upsertAdminRole);

export default router;
