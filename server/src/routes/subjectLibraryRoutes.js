import { Router } from "express";
import { protect, requireAdmin } from "../middleware/auth.js";
import {
  archiveCurriculumHandler,
  createLessonHandler,
  createModuleHandler,
  createPhaseHandler,
  createQuestionHandler,
  createResourceHandler,
  createSubjectHandler,
  createTopicHandler,
  deleteLessonHandler,
  deleteModuleHandler,
  deletePhaseHandler,
  deleteQuestionHandler,
  deleteResourceHandler,
  deleteSubjectHandler,
  deleteTopicHandler,
  generateAiLessonDraftHandler,
  getAdminOverviewHandler,
  getSubjectByIdHandler,
  getSubjectCurriculumHandler,
  listSubjectsHandler,
  listTopicLessonsHandler,
  listTopicQuestionsHandler,
  listTopicResourcesHandler,
  publishCurriculumHandler,
  reportBrokenResourceHandler,
  submitReviewHandler,
  updateLessonHandler,
  updateModuleHandler,
  updatePhaseHandler,
  updateQuestionHandler,
  updateResourceHandler,
  updateSubjectHandler,
  updateTopicHandler,
  verifyCurriculumHandler,
} from "../controllers/subjectLibraryController.js";

const router = Router();

// Subjects
router.get("/subjects/admin/overview", protect, requireAdmin, getAdminOverviewHandler);
router.post("/subjects/admin/ai-draft-lesson", protect, requireAdmin, generateAiLessonDraftHandler);
router.get("/subjects", listSubjectsHandler);
router.get("/subjects/:id", getSubjectByIdHandler);
router.get("/subjects/:id/curriculum", getSubjectCurriculumHandler);
router.post("/subjects", protect, requireAdmin, createSubjectHandler);
router.put("/subjects/:id", protect, requireAdmin, updateSubjectHandler);
router.delete("/subjects/:id", protect, requireAdmin, deleteSubjectHandler);

// Curriculum Hierarchy
router.post("/curriculum/phases", protect, requireAdmin, createPhaseHandler);
router.put("/curriculum/phases/:id", protect, requireAdmin, updatePhaseHandler);
router.delete("/curriculum/phases/:id", protect, requireAdmin, deletePhaseHandler);

router.post("/curriculum/modules", protect, requireAdmin, createModuleHandler);
router.put("/curriculum/modules/:id", protect, requireAdmin, updateModuleHandler);
router.delete("/curriculum/modules/:id", protect, requireAdmin, deleteModuleHandler);

router.post("/curriculum/topics", protect, requireAdmin, createTopicHandler);
router.put("/curriculum/topics/:id", protect, requireAdmin, updateTopicHandler);
router.delete("/curriculum/topics/:id", protect, requireAdmin, deleteTopicHandler);

// Lessons
router.get("/topics/:id/lessons", listTopicLessonsHandler);
router.post("/lessons", protect, requireAdmin, createLessonHandler);
router.put("/lessons/:id", protect, requireAdmin, updateLessonHandler);
router.delete("/lessons/:id", protect, requireAdmin, deleteLessonHandler);

// Question Bank
router.get("/topics/:id/questions", listTopicQuestionsHandler);
router.post("/questions", protect, requireAdmin, createQuestionHandler);
router.put("/questions/:id", protect, requireAdmin, updateQuestionHandler);
router.delete("/questions/:id", protect, requireAdmin, deleteQuestionHandler);

// Resources
router.get("/topics/:id/resources", listTopicResourcesHandler);
router.post("/resources", protect, requireAdmin, createResourceHandler);
router.put("/resources/:id", protect, requireAdmin, updateResourceHandler);
router.post("/resources/:id/report-broken", protect, reportBrokenResourceHandler);
router.delete("/resources/:id", protect, requireAdmin, deleteResourceHandler);

// Review & Publishing
router.post("/curriculum/:id/submit-review", protect, requireAdmin, submitReviewHandler);
router.post("/curriculum/:id/verify", protect, requireAdmin, verifyCurriculumHandler);
router.post("/curriculum/:id/publish", protect, requireAdmin, publishCurriculumHandler);
router.post("/curriculum/:id/archive", protect, requireAdmin, archiveCurriculumHandler);

export default router;
