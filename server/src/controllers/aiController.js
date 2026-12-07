import UserActivity from "../models/UserActivity.js";
import { callMlImprove } from "../services/mlClient.js";

function buildDeterministicSuggestions(resumeText, targetRole) {
  const lines = resumeText
    .split(/\r?\n/)
    .map((l) => l.trim().replace(/^[-•*]\s*/, ""))
    .filter((l) => l.length >= 20 && l.split(/\s+/).length >= 4);

  const weakVerbs = /^(worked on|helped with|created|made|did|responsible for)\b/i;
  const candidates = lines.filter((l) => weakVerbs.test(l) || !/\d+%|\d+\+/.test(l)).slice(0, 3);

  const suggestions = candidates.map((orig) => ({
    target_section: "Experience / Projects",
    title: "Stronger Action Verb & Technical Clarity",
    original: orig,
    example_text:
      orig.replace(weakVerbs, "Engineered and delivered") +
      " with modular architecture and automated validation.",
    instruction:
      "Use a strong engineering action verb and clarify technical scope without inventing fake metrics.",
  }));

  if (suggestions.length === 0) {
    suggestions.push({
      target_section: "Professional Summary",
      title: `Tailor Summary for ${targetRole || "Target Role"}`,
      original: lines[0] || "Software Developer",
      example_text: `${targetRole || "Software Developer"} focused on building reliable, maintainable applications with clean code and automated testing.`,
      instruction: "Align your opening summary with the target role's core stack.",
    });
  }

  return suggestions;
}

export async function improveResumeWithAI(req, res, next) {
  try {
    const resumeText = (req.body.resumeText || "").trim();
    const targetRole = (req.body.targetRole || req.user?.targetRole || "Software Developer").trim();

    if (resumeText.length < 30) {
      return res.status(400).json({ message: "Provide at least 30 characters of resume text." });
    }

    let payload;
    try {
      const mlData = await callMlImprove({ resumeText, targetRole });
      payload = {
        source: mlData.source || "ml-nlp-engine",
        semanticEngine: mlData.semantic_engine || "lsa-svd",
        semanticAlignmentPct: mlData.semantic_alignment_pct ?? 0,
        missingSkills: mlData.missing_skills || [],
        suggestions: mlData.suggestions || [],
      };
    } catch (err) {
      if (err.status !== 503) throw err;
      payload = {
        source: "nlp-rules-fallback",
        mlOffline: true,
        suggestions: buildDeterministicSuggestions(resumeText, targetRole),
      };
    }

    await UserActivity.create({
      userId: req.user._id,
      action: "NLP Resume Suggestions",
      details: `Generated ${payload.suggestions.length} improvement(s) via ${payload.source}`,
    });

    return res.json(payload);
  } catch (err) {
    next(err);
  }
}
