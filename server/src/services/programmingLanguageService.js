import ProgrammingLanguage from "../models/programming/ProgrammingLanguage.js";
import StudentLanguageProgress from "../models/programming/StudentLanguageProgress.js";
import LanguageCurriculum from "../models/programming/LanguageCurriculum.js";
import Subject from "../models/subjectLibrary/Subject.js";
import CurriculumPhase from "../models/subjectLibrary/CurriculumPhase.js";
import CurriculumModule from "../models/subjectLibrary/CurriculumModule.js";
import CurriculumTopic from "../models/subjectLibrary/CurriculumTopic.js";
import Lesson from "../models/subjectLibrary/Lesson.js";
import Question from "../models/subjectLibrary/Question.js";
import LearningResource from "../models/subjectLibrary/LearningResource.js";
import { LANGUAGE_CURRICULA } from "./languageCurriculumData.js";

export const INITIAL_PROGRAMMING_LANGUAGES = [
  {
    name: "C",
    slug: "c",
    shortCode: "C",
    tagline: "Procedural systems language powering kernels and embedded firmware",
    description:
      "Master memory layout, pointers, structs, dynamic allocation, and low-level systems programming fundamentals.",
    difficulty: "Intermediate",
    isPopular: true,
    modulesCount: 8,
    lessonsCount: 42,
    estimatedHours: 45,
    officialDocsUrl: "https://en.cppreference.com/w/c",
    sequence: 1,
  },
  {
    name: "C++",
    slug: "cpp",
    shortCode: "C++",
    tagline: "High-performance OOP and generic systems programming with STL",
    description:
      "Learn C++ syntax, pointers, OOP, templates, Standard Template Library (STL), and memory management for competitive coding and systems.",
    difficulty: "Intermediate",
    isPopular: true,
    modulesCount: 10,
    lessonsCount: 56,
    estimatedHours: 60,
    officialDocsUrl: "https://en.cppreference.com/w/cpp",
    sequence: 2,
  },
  {
    name: "Java",
    slug: "java",
    shortCode: "JV",
    tagline: "Enterprise OOP language with JVM, Collections, Streams, and Concurrency",
    description:
      "Go from JVM basics, variables, and OOP to Collections Framework, Generics, Exception Handling, Multithreading, and Stream API.",
    difficulty: "Beginner",
    isPopular: true,
    modulesCount: 12,
    lessonsCount: 64,
    estimatedHours: 65,
    officialDocsUrl: "https://docs.oracle.com/en/java/",
    sequence: 3,
  },
  {
    name: "Python",
    slug: "python",
    shortCode: "PY",
    tagline: "Clean, versatile language for automation, backend, and data science",
    description:
      "Build fluency in Pythonic data structures, functions, OOP, decorators, generators, file I/O, and modular software design.",
    difficulty: "Beginner",
    isPopular: true,
    modulesCount: 10,
    lessonsCount: 52,
    estimatedHours: 45,
    officialDocsUrl: "https://docs.python.org/3/",
    sequence: 4,
  },
  {
    name: "JavaScript",
    slug: "javascript",
    shortCode: "JS",
    tagline: "The core language of the web: closures, async/await, and event loop",
    description:
      "Master execution context, prototypes, closures, promises, async/await, DOM APIs, and modern ES6+ patterns.",
    difficulty: "Beginner",
    isPopular: true,
    modulesCount: 10,
    lessonsCount: 54,
    estimatedHours: 50,
    officialDocsUrl: "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
    sequence: 5,
  },
  {
    name: "TypeScript",
    slug: "typescript",
    shortCode: "TS",
    tagline: "Statically typed JavaScript for scalable, maintainable codebases",
    description:
      "Learn type inference, interfaces, union/intersection types, generics, utility types, and strict compiler configuration.",
    difficulty: "Intermediate",
    isPopular: true,
    modulesCount: 8,
    lessonsCount: 38,
    estimatedHours: 35,
    officialDocsUrl: "https://www.typescriptlang.org/docs/",
    sequence: 6,
  },
  {
    name: "C#",
    slug: "csharp",
    shortCode: "C#",
    tagline: "Modern type-safe OOP language for enterprise, cloud, and games",
    description:
      "Explore C# type system, OOP, LINQ, async/await, delegates, events, and generics on the .NET runtime.",
    difficulty: "Intermediate",
    isPopular: false,
    modulesCount: 9,
    lessonsCount: 44,
    estimatedHours: 50,
    officialDocsUrl: "https://learn.microsoft.com/en-us/dotnet/csharp/",
    sequence: 7,
  },
  {
    name: "Go",
    slug: "go",
    shortCode: "GO",
    tagline: "Simple, fast compiled language built for cloud & concurrency",
    description:
      "Master slices, maps, structs, interfaces, error handling, goroutines, channels, and concurrent worker patterns.",
    difficulty: "Intermediate",
    isPopular: true,
    modulesCount: 8,
    lessonsCount: 36,
    estimatedHours: 40,
    officialDocsUrl: "https://go.dev/doc/",
    sequence: 8,
  },
  {
    name: "PHP",
    slug: "php",
    shortCode: "PHP",
    tagline: "Server-side scripting language powering modern web backends",
    description:
      "Learn PHP syntax, arrays, associative structures, OOP, namespaces, error handling, and secure server-side scripting.",
    difficulty: "Beginner",
    isPopular: false,
    modulesCount: 7,
    lessonsCount: 34,
    estimatedHours: 35,
    officialDocsUrl: "https://www.php.net/docs.php",
    sequence: 9,
  },
  {
    name: "Kotlin",
    slug: "kotlin",
    shortCode: "KT",
    tagline: "Concise, null-safe JVM language for Android and backend services",
    description:
      "Learn null safety, data classes, extension functions, higher-order functions, collections, and coroutines.",
    difficulty: "Intermediate",
    isPopular: false,
    modulesCount: 8,
    lessonsCount: 40,
    estimatedHours: 42,
    officialDocsUrl: "https://kotlinlang.org/docs/home.html",
    sequence: 10,
  },
  {
    name: "Swift",
    slug: "swift",
    shortCode: "SW",
    tagline: "Safe, fast, expressive language for Apple platforms",
    description:
      "Master optionals, value vs reference types, protocols, closures, error handling, and Swift concurrency.",
    difficulty: "Intermediate",
    isPopular: false,
    modulesCount: 8,
    lessonsCount: 38,
    estimatedHours: 42,
    officialDocsUrl: "https://www.swift.org/documentation/",
    sequence: 11,
  },
  {
    name: "Rust",
    slug: "rust",
    shortCode: "RS",
    tagline: "Memory-safe systems programming with ownership and zero-cost abstractions",
    description:
      "Understand ownership, borrowing, lifetimes, enums, pattern matching, traits, generics, and fearless concurrency.",
    difficulty: "Advanced",
    isPopular: true,
    modulesCount: 10,
    lessonsCount: 48,
    estimatedHours: 65,
    officialDocsUrl: "https://doc.rust-lang.org/book/",
    sequence: 12,
  },
  {
    name: "Ruby",
    slug: "ruby",
    shortCode: "RB",
    tagline: "Expressive, developer-friendly OOP scripting language",
    description:
      "Learn Ruby objects, blocks, procs, lambdas, modules, mixins, metaprogramming, and clean idiomatic code.",
    difficulty: "Beginner",
    isPopular: false,
    modulesCount: 7,
    lessonsCount: 32,
    estimatedHours: 30,
    officialDocsUrl: "https://www.ruby-lang.org/en/documentation/",
    sequence: 13,
  },
  {
    name: "Dart",
    slug: "dart",
    shortCode: "DT",
    tagline: "Client-optimized, sound null-safe language for cross-platform apps",
    description:
      "Master Dart sound null safety, classes, mixins, streams, futures, async/await, and isolates.",
    difficulty: "Beginner",
    isPopular: false,
    modulesCount: 7,
    lessonsCount: 32,
    estimatedHours: 32,
    officialDocsUrl: "https://dart.dev/guides",
    sequence: 14,
  },
  {
    name: "R",
    slug: "r",
    shortCode: "R",
    tagline: "Statistical computing and data analysis programming language",
    description:
      "Learn vectors, matrices, factors, data frames, functional apply-family operations, and statistical scripting.",
    difficulty: "Intermediate",
    isPopular: false,
    modulesCount: 7,
    lessonsCount: 30,
    estimatedHours: 35,
    officialDocsUrl: "https://www.r-project.org/other-docs.html",
    sequence: 15,
  },
];

let seeded = false;

async function syncLanguageToNormalizedSubject(lang, phases) {
  const subjectSlug = `lang-${lang.slug}`;
  let subject = await Subject.findOne({ slug: subjectSlug, isDeleted: false });
  if (subject) return; // Already synced to normalized collections

  subject = await Subject.create({
    name: `${lang.name} Programming`,
    slug: subjectSlug,
    category: "Programming Languages",
    description: lang.description,
    primaryLanguage: lang.name,
    status: "Published",
    currentVersion: 1,
  });

  let prevTopicId = null;
  for (const phaseData of phases) {
    const phaseDoc = await CurriculumPhase.create({
      subjectId: subject._id,
      title: phaseData.title,
      description: phaseData.description || "",
      sequence: phaseData.sequence,
      status: "Published",
    });

    for (const modData of phaseData.modules || []) {
      const modDoc = await CurriculumModule.create({
        subjectId: subject._id,
        phaseId: phaseDoc._id,
        title: modData.title,
        description: modData.description || "",
        sequence: modData.sequence,
        estimatedMinutes: modData.estimatedMinutes || 120,
        status: "Published",
      });

      for (let tIdx = 0; tIdx < (modData.topics || []).length; tIdx += 1) {
        const tData = modData.topics[tIdx];
        const topicDoc = await CurriculumTopic.create({
          subjectId: subject._id,
          phaseId: phaseDoc._id,
          moduleId: modDoc._id,
          title: tData.title,
          slug: tData.slug,
          description: tData.keyConcept || "",
          sequence: tIdx + 1,
          difficulty: tData.difficulty || "Beginner",
          estimatedMinutes: tData.estimatedMinutes || 30,
          subtopics: (tData.subtopics || []).map((st, sIdx) => ({
            title: st,
            sequence: sIdx + 1,
          })),
          prerequisites: prevTopicId
            ? [{ topicId: prevTopicId, type: "required", minCompletionPct: 70, minAssessmentScore: 60 }]
            : [],
          status: "Published",
        });
        prevTopicId = topicDoc._id;

        // Normalized Lessons
        for (let lIdx = 0; lIdx < (tData.lessons || []).length; lIdx += 1) {
          const lData = tData.lessons[lIdx];
          await Lesson.create({
            subjectId: subject._id,
            topicId: topicDoc._id,
            title: lData.title,
            shortDescription: tData.keyConcept || "",
            learningObjectives: [
              `Understand ${tData.title} in ${lang.name}`,
              `Apply ${tData.title} cleanly with edge-case awareness`,
            ],
            detailedTheory: lData.theory || "",
            conceptExplanation: tData.keyConcept || "",
            codeExamples: lData.codeExample
              ? [
                  {
                    language: lang.name,
                    title: `${lang.name} Example`,
                    code: lData.codeExample,
                    explanation: lData.expectedOutput
                      ? `Expected Output: ${lData.expectedOutput}`
                      : "",
                  },
                ]
              : [],
            dryRun: lData.dryRun || "",
            commonMistakes: lData.commonMistakes || [],
            estimatedMinutes: tData.estimatedMinutes || 25,
            difficulty: tData.difficulty || "Beginner",
            sequence: lIdx + 1,
            status: "Published",
          });
        }

        // Normalized Questions (Quiz + Original/External Problems)
        const qDifficulty =
          tData.difficulty === "Intermediate" ? "Medium" : tData.difficulty || "Beginner";
        for (const qItem of tData.quiz || []) {
          await Question.create({
            subjectId: subject._id,
            topicId: topicDoc._id,
            category: "MCQ",
            title: `${tData.title} — Concept Check`,
            problemStatement: qItem.question,
            difficulty: qDifficulty,
            mcqOptions: qItem.options || [],
            correctOptionIndex: qItem.correctIndex ?? 0,
            solutionExplanation: qItem.explanation || "",
            status: "Published",
          });
        }

        for (const prob of tData.problems || []) {
          await Question.create({
            subjectId: subject._id,
            topicId: topicDoc._id,
            category: "Coding",
            title: prob.title,
            problemStatement: `Solve "${prob.title}" (${prob.platform}) using ${lang.name}.`,
            difficulty: prob.difficulty || "Easy",
            externalLinks: [
              {
                platform: prob.platform || "LeetCode",
                url: prob.url,
                title: prob.title,
                verificationStatus: "Verified",
              },
            ],
            status: "Published",
          });

          await LearningResource.create({
            subjectId: subject._id,
            topicId: topicDoc._id,
            title: `${prob.title} (${prob.platform})`,
            url: prob.url,
            platform: prob.platform || "LeetCode",
            resourceType: "Coding Problem",
            language: lang.name,
            difficulty: tData.difficulty || "Beginner",
            verificationStatus: "Verified",
            lastVerifiedAt: new Date(),
            status: "Published",
          });
        }
      }
    }
  }
}

export async function ensureProgrammingLanguagesSeeded() {
  if (seeded) {
    const count = await LanguageCurriculum.countDocuments({ schemaVersion: 2 });
    if (count >= INITIAL_PROGRAMMING_LANGUAGES.length) return;
  }

  for (const lang of INITIAL_PROGRAMMING_LANGUAGES) {
    await ProgrammingLanguage.updateOne(
      { slug: lang.slug },
      { $setOnInsert: { ...lang, status: "Published" } },
      { upsert: true }
    );
    const phases = LANGUAGE_CURRICULA[lang.slug] || [];
    if (phases.length > 0) {
      await LanguageCurriculum.updateOne(
        { languageSlug: lang.slug },
        { $set: { languageSlug: lang.slug, schemaVersion: 2, phases } },
        { upsert: true }
      );
      await syncLanguageToNormalizedSubject(lang, phases);
    }
  }
  seeded = true;
}

export async function listProgrammingLanguages({ q = "", filter = "all", userId = null } = {}) {
  await ensureProgrammingLanguagesSeeded();

  const query = { status: "Published" };
  if (filter === "beginner") query.difficulty = "Beginner";
  else if (filter === "intermediate") query.difficulty = "Intermediate";
  else if (filter === "advanced") query.difficulty = "Advanced";
  else if (filter === "popular") query.isPopular = true;

  if (q && String(q).trim()) {
    const regex = new RegExp(String(q).trim(), "i");
    query.$or = [{ name: regex }, { tagline: regex }, { description: regex }];
  }

  const languages = await ProgrammingLanguage.find(query).sort({ sequence: 1 }).lean();

  let progressMap = new Map();
  if (userId) {
    const progresses = await StudentLanguageProgress.find({ userId }).lean();
    progressMap = new Map(progresses.map((p) => [p.languageSlug, p]));
  }

  let enriched = languages.map((lang) => {
    const prog = progressMap.get(lang.slug);
    return {
      ...lang,
      progressPct: prog?.progressPct || 0,
      completedLessonsCount: prog?.completedLessonsCount || 0,
      lastLessonSlug: prog?.lastLessonSlug || "",
    };
  });

  if (filter === "continue") {
    enriched = enriched.filter((l) => l.progressPct > 0 && l.progressPct < 100);
  }

  return enriched;
}

export async function getProgrammingLanguageBySlug(slug, userId = null) {
  await ensureProgrammingLanguagesSeeded();
  const language = await ProgrammingLanguage.findOne({
    slug: String(slug).toLowerCase(),
    status: "Published",
  }).lean();
  if (!language) return null;

  let [progress, curriculum] = await Promise.all([
    userId
      ? StudentLanguageProgress.findOne({ userId, languageSlug: language.slug }).lean()
      : Promise.resolve(null),
    LanguageCurriculum.findOne({ languageSlug: language.slug }).lean(),
  ]);

  const lightweightPhases = (curriculum?.phases || []).map((ph) => ({
    sequence: ph.sequence,
    title: ph.title,
    description: ph.description,
    modules: (ph.modules || []).map((mod) => ({
      sequence: mod.sequence,
      title: mod.title,
      description: mod.description,
      difficulty: mod.difficulty,
      estimatedMinutes: mod.estimatedMinutes,
      topics: (mod.topics || []).map((tp) => ({
        title: tp.title,
        slug: tp.slug,
        difficulty: tp.difficulty,
        estimatedMinutes: tp.estimatedMinutes,
        subtopics: tp.subtopics || [],
        problems: tp.problems || [],
        lessonCount: tp.lessons?.length || 1,
        quizCount: tp.quiz?.length || 0,
      })),
    })),
  }));

  return {
    language,
    phases: lightweightPhases,
    progress: progress || {
      completedLessonsCount: 0,
      completedTopicsCount: 0,
      progressPct: 0,
      streakDays: 0,
      lastLessonSlug: "",
    },
  };
}

/**
 * Lazy-load full normalized Lesson, Question, and Resource details for a single topic.
 */
export async function getLanguageTopicDetail(languageSlug, topicSlug) {
  await ensureProgrammingLanguagesSeeded();
  const slugLower = String(languageSlug).toLowerCase();
  const topicLower = String(topicSlug).toLowerCase();

  const subject = await Subject.findOne({
    slug: `lang-${slugLower}`,
    isDeleted: false,
  }).lean();

  if (subject) {
    const topic = await CurriculumTopic.findOne({
      subjectId: subject._id,
      slug: topicLower,
      isDeleted: false,
    }).lean();

    if (topic) {
      const [lessons, questions, resources] = await Promise.all([
        Lesson.find({ topicId: topic._id, isDeleted: false }).sort({ sequence: 1 }).lean(),
        Question.find({ topicId: topic._id, isDeleted: false }).sort({ createdAt: 1 }).lean(),
        LearningResource.find({ topicId: topic._id, isDeleted: false }).sort({ createdAt: 1 }).lean(),
      ]);

      return {
        source: "normalized",
        topic,
        lessons,
        mcqs: questions.filter((q) => q.category === "MCQ"),
        problems: questions.filter((q) => q.category !== "MCQ"),
        resources,
      };
    }
  }

  return null;
}
