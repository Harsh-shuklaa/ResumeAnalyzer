import CurriculumRole from "../models/CurriculumRole.js";
import ProblemItem from "../models/ProblemItem.js";
import TopicContent from "../models/TopicContent.js";
import UserActivity from "../models/UserActivity.js";
import { ensureCurriculumSeeded, slugifyTopic } from "../services/curriculumService.js";

export async function listAdminCurriculum(req, res, next) {
  try {
    await ensureCurriculumSeeded();
    const [topics, problems, roles] = await Promise.all([
      TopicContent.find().sort({ subject: 1, title: 1 }),
      ProblemItem.find().sort({ topicSlug: 1, difficulty: 1 }),
      CurriculumRole.find().sort({ roleKey: 1 }),
    ]);
    return res.json({ topics, problems, roles });
  } catch (err) {
    next(err);
  }
}

export async function upsertAdminTopic(req, res, next) {
  try {
    const {
      title,
      slug,
      subject,
      skillTag,
      difficulty,
      estimatedMinutes,
      summary,
      beginnerIntro,
      javaCode,
      timeComplexity,
      spaceComplexity,
      mcqQuestion,
      mcqOptions,
      mcqCorrectIndex,
      isPublished,
    } = req.body;

    if (!title || !subject || !skillTag) {
      return res.status(400).json({ message: "title, subject, and skillTag are required." });
    }

    const cleanSlug = slugifyTopic(slug || title);
    const updateDoc = {
      slug: cleanSlug,
      title: title.trim(),
      subject: subject.trim(),
      skillTag: skillTag.trim(),
      difficulty: ["Beginner", "Intermediate", "Advanced"].includes(difficulty)
        ? difficulty
        : "Intermediate",
      estimatedMinutes: Number(estimatedMinutes || 60),
      isPublished: typeof isPublished === "boolean" ? isPublished : true,
      conceptExplanation: {
        summary: (summary || "").trim(),
        beginnerIntro: (beginnerIntro || "").trim(),
        realWorldApps: [],
        terminology: [],
        commonMisconceptions: [],
      },
      implementations: javaCode
        ? [
            {
              language: "Java",
              approachName: "Verified Implementation",
              code: javaCode,
              explanation: summary || "",
              dryRun: "",
              timeComplexity: timeComplexity || "O(n)",
              spaceComplexity: spaceComplexity || "O(1)",
            },
          ]
        : [],
      assessmentQuestions:
        mcqQuestion && Array.isArray(mcqOptions) && mcqOptions.length >= 2
          ? [
              {
                question: mcqQuestion,
                options: mcqOptions,
                correctIndex: Number(mcqCorrectIndex || 0),
                explanation: summary || "",
              },
            ]
          : [],
    };

    const topic = await TopicContent.findOneAndUpdate(
      { slug: cleanSlug },
      { $set: updateDoc },
      { new: true, upsert: true }
    );

    await UserActivity.create({
      userId: req.user._id,
      action: "Admin Curriculum Updated",
      details: `Saved topic ${topic.title} (${topic.slug})`,
    });

    return res.status(201).json({ topic });
  } catch (err) {
    next(err);
  }
}

export async function toggleTopicPublish(req, res, next) {
  try {
    const cleanSlug = slugifyTopic(req.params.slug);
    const topic = await TopicContent.findOne({ slug: cleanSlug });
    if (!topic) return res.status(404).json({ message: "Topic not found." });

    topic.isPublished = !topic.isPublished;
    await topic.save();
    return res.json({ topic });
  } catch (err) {
    next(err);
  }
}

export async function upsertAdminProblem(req, res, next) {
  try {
    const {
      title,
      topicSlug,
      difficulty,
      statement,
      hints,
      editorial,
      externalUrl,
      platform,
    } = req.body;

    if (!title || !topicSlug || !statement) {
      return res.status(400).json({ message: "title, topicSlug, and statement are required." });
    }

    const cleanSlug = slugifyTopic(title);
    const problem = await ProblemItem.findOneAndUpdate(
      { slug: cleanSlug },
      {
        $set: {
          slug: cleanSlug,
          topicSlug: slugifyTopic(topicSlug),
          title: title.trim(),
          difficulty: ["Easy", "Medium", "Hard"].includes(difficulty) ? difficulty : "Medium",
          statement: statement.trim(),
          hints: Array.isArray(hints) ? hints : hints ? [String(hints)] : [],
          editorial: editorial || "",
          externalUrl: externalUrl || "",
          platform: platform || "LeetCode",
          isPublished: true,
        },
      },
      { new: true, upsert: true }
    );

    return res.status(201).json({ problem });
  } catch (err) {
    next(err);
  }
}

export async function upsertAdminRole(req, res, next) {
  try {
    const { roleKey, title, description, phases, isPublished } = req.body;
    if (!roleKey || !title) {
      return res.status(400).json({ message: "roleKey and title are required." });
    }
    const role = await CurriculumRole.findOneAndUpdate(
      { roleKey: slugifyTopic(roleKey) },
      {
        $set: {
          roleKey: slugifyTopic(roleKey),
          title: title.trim(),
          description: description || "",
          phases: Array.isArray(phases) ? phases : [],
          isPublished: typeof isPublished === "boolean" ? isPublished : true,
        },
      },
      { new: true, upsert: true }
    );
    return res.status(201).json({ role });
  } catch (err) {
    next(err);
  }
}
