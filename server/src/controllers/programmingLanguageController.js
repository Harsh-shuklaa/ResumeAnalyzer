import jwt from "jsonwebtoken";
import User from "../models/User.js";
import {
  getLanguageTopicDetail,
  getProgrammingLanguageBySlug,
  listProgrammingLanguages,
} from "../services/programmingLanguageService.js";
import { listEcosystemForLanguage } from "../services/cEcosystemService.js";
import Subject from "../models/subjectLibrary/Subject.js";
import { getSubjectCurriculumTree } from "../services/subjectLibraryService.js";

async function resolveOptionalUserId(req) {
  try {
    const authHeader = req.headers.authorization || "";
    if (!authHeader.startsWith("Bearer ")) return null;
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("_id").lean();
    return user?._id || null;
  } catch {
    return null;
  }
}

export async function listLanguagesHandler(req, res, next) {
  try {
    const userId = req.user?._id || (await resolveOptionalUserId(req));
    const languages = await listProgrammingLanguages({
      q: req.query.q || "",
      filter: req.query.filter || "all",
      userId,
    });
    return res.json({ languages, total: languages.length });
  } catch (err) {
    next(err);
  }
}

export async function getLanguageDetailHandler(req, res, next) {
  try {
    const userId = req.user?._id || (await resolveOptionalUserId(req));
    const result = await getProgrammingLanguageBySlug(req.params.slug, userId);
    if (!result) {
      return res.status(404).json({ message: "Programming language not found." });
    }
    return res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getLanguageTopicDetailHandler(req, res, next) {
  try {
    const detail = await getLanguageTopicDetail(req.params.slug, req.params.topicSlug);
    if (!detail) {
      return res.status(404).json({ message: "Topic not found for this language." });
    }
    return res.json(detail);
  } catch (err) {
    next(err);
  }
}

export async function listLanguageEcosystemHandler(req, res, next) {
  try {
    const data = await listEcosystemForLanguage(req.params.slug, {
      category: req.query.category || "",
      q: req.query.q || "",
    });
    return res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function getEcosystemTechDetailHandler(req, res, next) {
  try {
    const tech = await Subject.findOne({
      slug: String(req.params.techSlug).toLowerCase(),
      parentLanguageSlug: String(req.params.slug).toLowerCase(),
      isDeleted: false,
    }).lean();
    if (!tech) {
      return res.status(404).json({ message: "Ecosystem technology not found." });
    }
    const tree = await getSubjectCurriculumTree(tech._id, { includeUnpublished: false });
    return res.json(tree);
  } catch (err) {
    next(err);
  }
}
