import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Subject from "../models/subjectLibrary/Subject.js";
import CurriculumPhase from "../models/subjectLibrary/CurriculumPhase.js";
import CurriculumModule from "../models/subjectLibrary/CurriculumModule.js";
import CurriculumTopic from "../models/subjectLibrary/CurriculumTopic.js";
import Lesson from "../models/subjectLibrary/Lesson.js";
import Question from "../models/subjectLibrary/Question.js";
import LearningResource from "../models/subjectLibrary/LearningResource.js";
import {
  assertValidObjectId,
  createHttpError,
  generateAiLessonDraft,
  getAdminOverviewStats,
  getSubjectCurriculumTree,
  slugify,
  transitionSubjectStatus,
  validateTopicPrerequisites,
} from "../services/subjectLibraryService.js";

async function resolveOptionalUser(req) {
  try {
    const authHeader = req.headers.authorization || "";
    if (!authHeader.startsWith("Bearer ")) return null;
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return await User.findById(decoded.id).lean();
  } catch {
    return null;
  }
}

/* ===========================
   SUBJECTS & OVERVIEW
=========================== */

export async function getAdminOverviewHandler(req, res, next) {
  try {
    const overview = await getAdminOverviewStats();
    return res.json(overview);
  } catch (err) {
    next(err);
  }
}

export async function listSubjectsHandler(req, res, next) {
  try {
    const caller = req.user || (await resolveOptionalUser(req));
    const isAdmin = caller?.role === "admin";

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
    const skip = (page - 1) * limit;

    const filter = { isDeleted: false };
    if (!isAdmin || req.query.publishedOnly === "true") {
      filter.status = "Published";
    } else if (req.query.status) {
      filter.status = req.query.status;
    }

    if (req.query.category) {
      filter.category = req.query.category;
    }
    if (req.query.q) {
      const regex = new RegExp(String(req.query.q).trim(), "i");
      filter.$or = [{ name: regex }, { description: regex }];
    }

    const [subjects, total] = await Promise.all([
      Subject.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(limit).lean(),
      Subject.countDocuments(filter),
    ]);

    return res.json({
      subjects,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
    });
  } catch (err) {
    next(err);
  }
}

export async function getSubjectByIdHandler(req, res, next) {
  try {
    assertValidObjectId(req.params.id, "subjectId");
    const caller = req.user || (await resolveOptionalUser(req));
    const isAdmin = caller?.role === "admin";

    const filter = { _id: req.params.id, isDeleted: false };
    if (!isAdmin) filter.status = "Published";

    const subject = await Subject.findOne(filter).lean();
    if (!subject) throw createHttpError(404, "Subject not found.");

    return res.json({ subject });
  } catch (err) {
    next(err);
  }
}

export async function createSubjectHandler(req, res, next) {
  try {
    const { name, category, description, primaryLanguage } = req.body || {};
    if (!name || !String(name).trim()) {
      throw createHttpError(400, "Subject name is required.");
    }
    const slug = slugify(req.body.slug || name);
    const existing = await Subject.findOne({ slug, isDeleted: false });
    if (existing) {
      throw createHttpError(409, `A subject with slug "${slug}" already exists.`);
    }

    const subject = await Subject.create({
      name: String(name).trim(),
      slug,
      category: category || "Core Computer Science",
      description: description || "",
      primaryLanguage: primaryLanguage || "Java",
      status: "Draft",
      createdBy: req.user._id,
      updatedBy: req.user._id,
    });

    return res.status(201).json({ subject });
  } catch (err) {
    next(err);
  }
}

export async function updateSubjectHandler(req, res, next) {
  try {
    assertValidObjectId(req.params.id, "subjectId");
    const subject = await Subject.findOne({ _id: req.params.id, isDeleted: false });
    if (!subject) throw createHttpError(404, "Subject not found.");

    const { name, category, description, primaryLanguage, status } = req.body || {};
    if (name !== undefined) subject.name = String(name).trim();
    if (category !== undefined) subject.category = category;
    if (description !== undefined) subject.description = description;
    if (primaryLanguage !== undefined) subject.primaryLanguage = primaryLanguage;
    if (status !== undefined) subject.status = status;
    subject.updatedBy = req.user._id;

    await subject.save();
    return res.json({ subject });
  } catch (err) {
    next(err);
  }
}

export async function deleteSubjectHandler(req, res, next) {
  try {
    assertValidObjectId(req.params.id, "subjectId");
    const subject = await Subject.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { $set: { isDeleted: true, status: "Archived", updatedBy: req.user._id } },
      { new: true }
    );
    if (!subject) throw createHttpError(404, "Subject not found.");
    return res.json({ message: "Subject archived and soft-deleted.", subject });
  } catch (err) {
    next(err);
  }
}

/* ===========================
   CURRICULUM HIERARCHY
=========================== */

export async function getSubjectCurriculumHandler(req, res, next) {
  try {
    const caller = req.user || (await resolveOptionalUser(req));
    const isAdmin = caller?.role === "admin";
    const data = await getSubjectCurriculumTree(req.params.id, {
      includeUnpublished: isAdmin,
    });
    return res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function createPhaseHandler(req, res, next) {
  try {
    const { subjectId, title, description, sequence } = req.body || {};
    assertValidObjectId(subjectId, "subjectId");
    if (!title || !String(title).trim()) throw createHttpError(400, "Phase title is required.");

    const subject = await Subject.findOne({ _id: subjectId, isDeleted: false });
    if (!subject) throw createHttpError(404, "Subject not found.");

    const count = await CurriculumPhase.countDocuments({ subjectId, isDeleted: false });
    const phase = await CurriculumPhase.create({
      subjectId,
      title: String(title).trim(),
      description: description || "",
      sequence: Number(sequence) || count + 1,
    });
    return res.status(201).json({ phase });
  } catch (err) {
    next(err);
  }
}

export async function updatePhaseHandler(req, res, next) {
  try {
    assertValidObjectId(req.params.id, "phaseId");
    const phase = await CurriculumPhase.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!phase) throw createHttpError(404, "Phase not found.");
    return res.json({ phase });
  } catch (err) {
    next(err);
  }
}

export async function deletePhaseHandler(req, res, next) {
  try {
    assertValidObjectId(req.params.id, "phaseId");
    const phase = await CurriculumPhase.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { $set: { isDeleted: true } },
      { new: true }
    );
    if (!phase) throw createHttpError(404, "Phase not found.");
    return res.json({ message: "Phase removed.", phase });
  } catch (err) {
    next(err);
  }
}

export async function createModuleHandler(req, res, next) {
  try {
    const { subjectId, phaseId, title, description, sequence, estimatedMinutes } = req.body || {};
    assertValidObjectId(subjectId, "subjectId");
    assertValidObjectId(phaseId, "phaseId");
    if (!title || !String(title).trim()) throw createHttpError(400, "Module title is required.");

    const phase = await CurriculumPhase.findOne({ _id: phaseId, subjectId, isDeleted: false });
    if (!phase) throw createHttpError(404, "Phase not found for this subject.");

    const count = await CurriculumModule.countDocuments({ phaseId, isDeleted: false });
    const mod = await CurriculumModule.create({
      subjectId,
      phaseId,
      title: String(title).trim(),
      description: description || "",
      sequence: Number(sequence) || count + 1,
      estimatedMinutes: Number(estimatedMinutes) || 120,
    });
    return res.status(201).json({ module: mod });
  } catch (err) {
    next(err);
  }
}

export async function updateModuleHandler(req, res, next) {
  try {
    assertValidObjectId(req.params.id, "moduleId");
    const mod = await CurriculumModule.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!mod) throw createHttpError(404, "Module not found.");
    return res.json({ module: mod });
  } catch (err) {
    next(err);
  }
}

export async function deleteModuleHandler(req, res, next) {
  try {
    assertValidObjectId(req.params.id, "moduleId");
    const mod = await CurriculumModule.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { $set: { isDeleted: true } },
      { new: true }
    );
    if (!mod) throw createHttpError(404, "Module not found.");
    return res.json({ message: "Module removed.", module: mod });
  } catch (err) {
    next(err);
  }
}

export async function createTopicHandler(req, res, next) {
  try {
    const {
      subjectId,
      phaseId,
      moduleId,
      title,
      description,
      sequence,
      difficulty,
      estimatedMinutes,
      subtopics,
      prerequisites,
    } = req.body || {};

    assertValidObjectId(subjectId, "subjectId");
    assertValidObjectId(phaseId, "phaseId");
    assertValidObjectId(moduleId, "moduleId");
    if (!title || !String(title).trim()) throw createHttpError(400, "Topic title is required.");

    const mod = await CurriculumModule.findOne({
      _id: moduleId,
      phaseId,
      subjectId,
      isDeleted: false,
    });
    if (!mod) throw createHttpError(404, "Module not found for this subject/phase.");

    const slug = slugify(req.body.slug || title);
    const existing = await CurriculumTopic.findOne({ subjectId, slug, isDeleted: false });
    if (existing) {
      throw createHttpError(409, `Topic slug "${slug}" already exists in this subject.`);
    }

    const validatedPrereqs = await validateTopicPrerequisites(subjectId, null, prerequisites);
    const count = await CurriculumTopic.countDocuments({ moduleId, isDeleted: false });

    const topic = await CurriculumTopic.create({
      subjectId,
      phaseId,
      moduleId,
      title: String(title).trim(),
      slug,
      description: description || "",
      sequence: Number(sequence) || count + 1,
      difficulty: difficulty || "Intermediate",
      estimatedMinutes: Number(estimatedMinutes) || 45,
      subtopics: Array.isArray(subtopics) ? subtopics : [],
      prerequisites: validatedPrereqs,
    });

    return res.status(201).json({ topic });
  } catch (err) {
    next(err);
  }
}

export async function updateTopicHandler(req, res, next) {
  try {
    assertValidObjectId(req.params.id, "topicId");
    const topic = await CurriculumTopic.findOne({ _id: req.params.id, isDeleted: false });
    if (!topic) throw createHttpError(404, "Topic not found.");

    const {
      title,
      description,
      sequence,
      difficulty,
      estimatedMinutes,
      subtopics,
      prerequisites,
      status,
    } = req.body || {};

    if (prerequisites !== undefined) {
      topic.prerequisites = await validateTopicPrerequisites(
        topic.subjectId,
        topic._id,
        prerequisites
      );
    }
    if (title !== undefined) topic.title = String(title).trim();
    if (description !== undefined) topic.description = description;
    if (sequence !== undefined) topic.sequence = Number(sequence);
    if (difficulty !== undefined) topic.difficulty = difficulty;
    if (estimatedMinutes !== undefined) topic.estimatedMinutes = Number(estimatedMinutes);
    if (subtopics !== undefined) topic.subtopics = subtopics;
    if (status !== undefined) topic.status = status;

    await topic.save();
    return res.json({ topic });
  } catch (err) {
    next(err);
  }
}

export async function deleteTopicHandler(req, res, next) {
  try {
    assertValidObjectId(req.params.id, "topicId");
    const topic = await CurriculumTopic.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { $set: { isDeleted: true } },
      { new: true }
    );
    if (!topic) throw createHttpError(404, "Topic not found.");
    return res.json({ message: "Topic deleted.", topic });
  } catch (err) {
    next(err);
  }
}

/* ===========================
   LESSONS
=========================== */

export async function listTopicLessonsHandler(req, res, next) {
  try {
    assertValidObjectId(req.params.id, "topicId");
    const caller = req.user || (await resolveOptionalUser(req));
    const isAdmin = caller?.role === "admin";

    const filter = { topicId: req.params.id, isDeleted: false };
    if (!isAdmin) filter.status = "Published";

    const lessons = await Lesson.find(filter).sort({ sequence: 1 }).lean();
    return res.json({ lessons });
  } catch (err) {
    next(err);
  }
}

export async function createLessonHandler(req, res, next) {
  try {
    const { topicId, title } = req.body || {};
    assertValidObjectId(topicId, "topicId");
    if (!title || !String(title).trim()) throw createHttpError(400, "Lesson title is required.");

    const topic = await CurriculumTopic.findOne({ _id: topicId, isDeleted: false });
    if (!topic) throw createHttpError(404, "Topic not found.");

    const count = await Lesson.countDocuments({ topicId, isDeleted: false });
    const lesson = await Lesson.create({
      ...req.body,
      subjectId: topic.subjectId,
      topicId: topic._id,
      title: String(title).trim(),
      sequence: Number(req.body.sequence) || count + 1,
    });
    return res.status(201).json({ lesson });
  } catch (err) {
    next(err);
  }
}

export async function updateLessonHandler(req, res, next) {
  try {
    assertValidObjectId(req.params.id, "lessonId");
    const lesson = await Lesson.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!lesson) throw createHttpError(404, "Lesson not found.");
    return res.json({ lesson });
  } catch (err) {
    next(err);
  }
}

export async function deleteLessonHandler(req, res, next) {
  try {
    assertValidObjectId(req.params.id, "lessonId");
    const lesson = await Lesson.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { $set: { isDeleted: true } },
      { new: true }
    );
    if (!lesson) throw createHttpError(404, "Lesson not found.");
    return res.json({ message: "Lesson deleted.", lesson });
  } catch (err) {
    next(err);
  }
}

/* ===========================
   QUESTION BANK
=========================== */

export async function listTopicQuestionsHandler(req, res, next) {
  try {
    assertValidObjectId(req.params.id, "topicId");
    const caller = req.user || (await resolveOptionalUser(req));
    const isAdmin = caller?.role === "admin";

    const filter = { topicId: req.params.id, isDeleted: false };
    if (!isAdmin) filter.status = "Published";
    if (req.query.category) filter.category = req.query.category;
    if (req.query.difficulty) filter.difficulty = req.query.difficulty;

    const questions = await Question.find(filter).sort({ createdAt: 1 }).lean();
    return res.json({ questions });
  } catch (err) {
    next(err);
  }
}

export async function createQuestionHandler(req, res, next) {
  try {
    const { topicId, title, problemStatement } = req.body || {};
    assertValidObjectId(topicId, "topicId");
    if (!title || !problemStatement) {
      throw createHttpError(400, "Question title and problemStatement are required.");
    }

    const topic = await CurriculumTopic.findOne({ _id: topicId, isDeleted: false });
    if (!topic) throw createHttpError(404, "Topic not found.");

    const question = await Question.create({
      ...req.body,
      subjectId: topic.subjectId,
      topicId: topic._id,
      title: String(title).trim(),
    });
    return res.status(201).json({ question });
  } catch (err) {
    next(err);
  }
}

export async function updateQuestionHandler(req, res, next) {
  try {
    assertValidObjectId(req.params.id, "questionId");
    const question = await Question.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!question) throw createHttpError(404, "Question not found.");
    return res.json({ question });
  } catch (err) {
    next(err);
  }
}

export async function deleteQuestionHandler(req, res, next) {
  try {
    assertValidObjectId(req.params.id, "questionId");
    const question = await Question.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { $set: { isDeleted: true } },
      { new: true }
    );
    if (!question) throw createHttpError(404, "Question not found.");
    return res.json({ message: "Question deleted.", question });
  } catch (err) {
    next(err);
  }
}

/* ===========================
   RESOURCE MAPPING
=========================== */

export async function listTopicResourcesHandler(req, res, next) {
  try {
    assertValidObjectId(req.params.id, "topicId");
    const caller = req.user || (await resolveOptionalUser(req));
    const isAdmin = caller?.role === "admin";

    const filter = { topicId: req.params.id, isDeleted: false };
    if (!isAdmin) filter.status = "Published";

    const resources = await LearningResource.find(filter).sort({ createdAt: 1 }).lean();
    return res.json({ resources });
  } catch (err) {
    next(err);
  }
}

export async function createResourceHandler(req, res, next) {
  try {
    const { topicId, title, url } = req.body || {};
    assertValidObjectId(topicId, "topicId");
    if (!title || !url) throw createHttpError(400, "Resource title and url are required.");

    const topic = await CurriculumTopic.findOne({ _id: topicId, isDeleted: false });
    if (!topic) throw createHttpError(404, "Topic not found.");

    const verificationStatus = req.body.verificationStatus || "Pending";
    const resource = await LearningResource.create({
      ...req.body,
      subjectId: topic.subjectId,
      topicId: topic._id,
      verificationStatus,
      lastVerifiedAt: verificationStatus === "Verified" ? new Date() : null,
      verifiedBy: verificationStatus === "Verified" ? req.user._id : null,
    });
    return res.status(201).json({ resource });
  } catch (err) {
    next(err);
  }
}

export async function updateResourceHandler(req, res, next) {
  try {
    assertValidObjectId(req.params.id, "resourceId");
    const updates = { ...req.body };
    if (updates.verificationStatus === "Verified") {
      updates.lastVerifiedAt = new Date();
      updates.verifiedBy = req.user._id;
      updates.brokenReportReason = "";
    }
    const resource = await LearningResource.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { $set: updates },
      { new: true, runValidators: true }
    );
    if (!resource) throw createHttpError(404, "Resource not found.");
    return res.json({ resource });
  } catch (err) {
    next(err);
  }
}

export async function reportBrokenResourceHandler(req, res, next) {
  try {
    assertValidObjectId(req.params.id, "resourceId");
    const resource = await LearningResource.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      {
        $set: {
          verificationStatus: "Broken",
          brokenReportReason: req.body?.reason || "Reported broken link",
        },
      },
      { new: true }
    );
    if (!resource) throw createHttpError(404, "Resource not found.");
    return res.json({ resource });
  } catch (err) {
    next(err);
  }
}

export async function deleteResourceHandler(req, res, next) {
  try {
    assertValidObjectId(req.params.id, "resourceId");
    const resource = await LearningResource.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { $set: { isDeleted: true } },
      { new: true }
    );
    if (!resource) throw createHttpError(404, "Resource not found.");
    return res.json({ message: "Resource deleted.", resource });
  } catch (err) {
    next(err);
  }
}

/* ===========================
   PUBLISHING & VERSIONING
=========================== */

export async function submitReviewHandler(req, res, next) {
  try {
    const subject = await transitionSubjectStatus(
      req.params.id,
      "SubmitReview",
      req.user._id,
      req.body?.notes
    );
    return res.json({ subject });
  } catch (err) {
    next(err);
  }
}

export async function verifyCurriculumHandler(req, res, next) {
  try {
    const subject = await transitionSubjectStatus(
      req.params.id,
      "Verify",
      req.user._id,
      req.body?.notes
    );
    return res.json({ subject });
  } catch (err) {
    next(err);
  }
}

export async function publishCurriculumHandler(req, res, next) {
  try {
    const subject = await transitionSubjectStatus(
      req.params.id,
      "Publish",
      req.user._id,
      req.body?.releaseNotes || req.body?.notes
    );
    return res.json({ subject });
  } catch (err) {
    next(err);
  }
}

export async function archiveCurriculumHandler(req, res, next) {
  try {
    const subject = await transitionSubjectStatus(
      req.params.id,
      "Archive",
      req.user._id,
      req.body?.notes
    );
    return res.json({ subject });
  } catch (err) {
    next(err);
  }
}

export async function generateAiLessonDraftHandler(req, res, next) {
  try {
    const result = await generateAiLessonDraft(req.body || {});
    return res.json(result);
  } catch (err) {
    next(err);
  }
}
