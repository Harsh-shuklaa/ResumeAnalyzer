import { Router } from "express";
import {
  getEcosystemTechDetailHandler,
  getLanguageDetailHandler,
  getLanguageTopicDetailHandler,
  listLanguageEcosystemHandler,
  listLanguagesHandler,
} from "../controllers/programmingLanguageController.js";

const router = Router();

router.get("/", listLanguagesHandler);
router.get("/:slug/ecosystem", listLanguageEcosystemHandler);
router.get("/:slug/ecosystem/:techSlug", getEcosystemTechDetailHandler);
router.get("/:slug", getLanguageDetailHandler);
router.get("/:slug/topics/:topicSlug", getLanguageTopicDetailHandler);

export default router;
