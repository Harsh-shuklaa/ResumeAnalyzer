import axios from "axios";
import CareerProfile from "../models/CareerProfile.js";
import CareerRoadmap from "../models/CareerRoadmap.js";
import TopicContent from "../models/TopicContent.js";
import UserTopicNote from "../models/UserTopicNote.js";
import UserActivity from "../models/UserActivity.js";
import { slugifyTopic } from "./curriculumService.js";

/**
 * Context-aware AI Learning Mentor (Backend-only).
 * Uses GEMINI_API_KEY if configured in server/.env, otherwise uses deterministic
 * curriculum + concept context without ever fabricating external scores or unlocking prerequisites.
 */
export async function askAiMentor({ userId, topicSlug, question, mode = "tutor" }) {
  const cleanPrompt = String(question || "").trim();
  if (cleanPrompt.length < 4) {
    const err = new Error("Please enter a question (min 4 characters).");
    err.status = 400;
    throw err;
  }

  const cleanSlug = topicSlug ? slugifyTopic(topicSlug) : "";
  const [profile, roadmap, topic, note] = await Promise.all([
    CareerProfile.findOne({ userId }),
    CareerRoadmap.findOne({ userId, status: "active" }).sort({ createdAt: -1 }),
    cleanSlug ? TopicContent.findOne({ slug: cleanSlug }) : null,
    cleanSlug ? UserTopicNote.findOne({ userId, topicSlug: cleanSlug }) : null,
  ]);

  const contextSummary = {
    targetRole: roadmap?.targetRole || profile?.targetRole || "Software Developer",
    preferredLanguage: profile?.learningPreferences?.preferredLanguage || "Java",
    topicTitle: topic?.title || cleanSlug || "General Engineering",
    masteryLevel: note?.masteryLevel || "Beginner",
  };

  // Optional Gemini backend call only when GEMINI_API_KEY is explicitly configured
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    try {
      const sysPrompt = `You are a concise, accurate technical mentor for a ${contextSummary.targetRole} student (${contextSummary.masteryLevel}, preferred language: ${contextSummary.preferredLanguage}). Topic: ${contextSummary.topicTitle}. Mode: ${mode}. Never reveal full solutions immediately in 'hint' mode. Respond in JSON with keys: answer (string), keyTakeaways (array of strings), nextAction (string).`;
      const { data } = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          contents: [{ parts: [{ text: `${sysPrompt}\n\nStudent Question: ${cleanPrompt}` }] }],
          generationConfig: { responseMimeType: "application/json" },
        },
        { timeout: 12000 }
      );
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
      const parsed = JSON.parse(rawText);
      if (parsed?.answer) {
        await UserActivity.create({
          userId,
          action: "AI Mentor Session",
          details: `${contextSummary.topicTitle} (${mode}) via Gemini`,
        });
        return { source: "gemini", context: contextSummary, ...parsed };
      }
    } catch {
      // Fall through cleanly to local curriculum mentor
    }
  }

  // Deterministic curriculum-grounded mentor fallback
  const ce = topic?.conceptExplanation || {};
  const impl = topic?.implementations?.[topic.implementations.length - 1];
  let answer = "";
  const keyTakeaways = [];

  if (mode === "hint") {
    answer = ce.beginnerIntro
      ? `Hint for ${contextSummary.topicTitle}: ${ce.beginnerIntro} Focus on identifying the state or invariant before optimizing.`
      : `Break ${contextSummary.topicTitle} into Brute Force first, verify constraints, then identify repeated work you can eliminate.`;
    keyTakeaways.push("Start with a small concrete example and dry-run it.");
    if (impl?.timeComplexity) keyTakeaways.push(`Target complexity: Time ${impl.timeComplexity}, Space ${impl.spaceComplexity}.`);
  } else {
    answer =
      ce.summary ||
      `For ${contextSummary.topicTitle} (${contextSummary.targetRole}), focus on core mechanics, edge cases, and ${contextSummary.preferredLanguage} implementation trade-offs.`;
    if (ce.commonMisconceptions?.length) {
      keyTakeaways.push(`Avoid common mistake: ${ce.commonMisconceptions[0]}`);
    }
    if (impl?.explanation) {
      keyTakeaways.push(impl.explanation);
    }
    if (!keyTakeaways.length) {
      keyTakeaways.push("Review concept definitions, write a clean dry run, and pass the topic MCQ.");
    }
  }

  await UserActivity.create({
    userId,
    action: "AI Mentor Session",
    details: `${contextSummary.topicTitle} (${mode}) via Curriculum Engine`,
  });

  return {
    source: "curriculum-mentor",
    context: contextSummary,
    answer,
    keyTakeaways,
    nextAction: `Complete the practice problems & topic assessment for ${contextSummary.topicTitle}.`,
  };
}
