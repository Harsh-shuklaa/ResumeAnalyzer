import axios from "axios";
import CareerProfile from "../models/CareerProfile.js";
import Resume from "../models/Resume.js";
import ResumeAnalysis from "../models/ResumeAnalysis.js";
import SkillProfile from "../models/SkillProfile.js";
import UserActivity from "../models/UserActivity.js";

const SKILL_CATEGORIES = {
  Languages: ["python", "java", "javascript", "typescript", "c++", "c#"],
  Frameworks: [
    "react", "node.js", "express.js", "tailwind css", "angular",
    "vue.js", "next.js", "django", "flask", "fastapi", "spring boot", ".net",
  ],
  Databases: ["sql", "nosql", "mongodb", "postgresql", "mysql", "sqlite", "redis", "firebase"],
  Tools: ["git", "docker", "kubernetes", "aws", "azure", "gcp", "ci/cd", "linux", "testing"],
};

const ROLE_CORE_MAP = {
  "MERN Stack Developer": ["react", "node.js", "express.js", "nosql", "javascript", "git"],
  "Frontend Developer": ["react", "javascript", "typescript", "html", "css", "tailwind css"],
  "Backend Developer": ["node.js", "python", "java", "sql", "rest api", "docker"],
  "Full Stack Developer": ["react", "node.js", "sql", "nosql", "javascript", "git"],
  "Java Developer": ["java", "spring boot", "sql", "rest api", "git"],
  "Python Developer": ["python", "django", "fastapi", "sql", "git"],
  "Data Scientist": ["python", "machine learning", "scikit-learn", "pandas", "numpy", "sql"],
  "DevOps Engineer": ["docker", "kubernetes", "aws", "ci/cd", "linux", "git"],
};

function countOccurrences(textLower, term) {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const matches = textLower.match(new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, "g"));
  return matches ? matches.length : 0;
}

async function fetchGithubSummary(githubUrls) {
  if (!githubUrls?.length) return null;
  const match = githubUrls[0].match(/github\.com\/([a-zA-Z0-9_-]+)/i);
  if (!match) return null;
  try {
    const { data } = await axios.get(`https://api.github.com/users/${match[1]}`, {
      timeout: 2500,
      headers: { "User-Agent": "SmartHire-AI" },
    });
    return { username: data.login, publicRepos: data.public_repos, followers: data.followers };
  } catch {
    return null;
  }
}

function buildRealityCheck(rawText, skillsSet, parsedData, targetRole) {
  const lower = rawText.toLowerCase();
  const langs = SKILL_CATEGORIES.Languages.filter((s) => skillsSet.has(s));
  const dbs = SKILL_CATEGORIES.Databases.filter((s) => skillsSet.has(s));
  const tools = SKILL_CATEGORIES.Tools.filter((s) => skillsSet.has(s));

  const dsaHits = ["dsa", "data structures", "algorithms", "leetcode", "problem solving"].filter((k) =>
    lower.includes(k)
  );
  const csHits = ["operating systems", "dbms", "computer networks", "oop", "system design"].filter((k) =>
    lower.includes(k)
  );
  const hasProjects = (parsedData?.sectionsFound || []).includes("projects");
  const hasMetrics = /\b\d+%|\b\d+\+/.test(lower);

  const mkStatus = (s) => (s >= 75 ? "Strong" : s >= 45 ? "Moderate" : "Gap");

  const progScore = Math.min(100, langs.length * 30 + (langs.length > 0 ? 20 : 0));
  const dsaScore = Math.min(100, dsaHits.length * 35 + (lower.includes("problem") ? 20 : 10));
  const projScore = (hasProjects ? 55 : 20) + (hasMetrics ? 25 : 0) + (parsedData?.github?.length ? 20 : 0);
  const dbScore = dbs.length >= 2 ? 85 : dbs.length === 1 ? 60 : 20;
  const csScore = Math.min(100, csHits.length * 25 + ((parsedData?.education?.length || 0) > 0 ? 25 : 0));
  const devScore = Math.min(100, tools.length * 22 + (skillsSet.has("rest api") ? 20 : 0));

  return [
    {
      area: "Programming Fundamentals",
      score: progScore,
      status: mkStatus(progScore),
      evidence: langs.length ? `Detected languages: ${langs.join(", ")}` : "No core programming languages detected",
      recommendation: langs.length < 2 ? "Strengthen at least 1 primary language + 1 secondary language." : "Good multi-language foundation.",
    },
    {
      area: "DSA & Problem Solving",
      score: dsaScore,
      status: mkStatus(dsaScore),
      evidence: dsaHits.length ? `Found mentions: ${dsaHits.join(", ")}` : "No explicit DSA / algorithm practice found in resume",
      recommendation: dsaHits.length === 0 ? "Practice arrays, trees, graphs & add coding profile links." : "Keep solving medium-level interview problems.",
    },
    {
      area: "Project Experience",
      score: Math.min(100, projScore),
      status: mkStatus(projScore),
      evidence: `${hasProjects ? "Projects section detected" : "No Projects section"}; ${hasMetrics ? "metrics present" : "missing quantified metrics"}`,
      recommendation: hasMetrics ? "Strong project evidence." : "Add GitHub links and measurable impact (%) to project bullets.",
    },
    {
      area: "Database Knowledge",
      score: dbScore,
      status: mkStatus(dbScore),
      evidence: dbs.length ? `Database skills: ${dbs.join(", ")}` : "No SQL or NoSQL database skills detected",
      recommendation: dbs.length < 2 ? "Learn both relational (SQL/PostgreSQL) and NoSQL (MongoDB) modeling." : "Solid SQL + NoSQL coverage.",
    },
    {
      area: "CS Fundamentals",
      score: csScore,
      status: mkStatus(csScore),
      evidence: csHits.length ? `Topics found: ${csHits.join(", ")}` : "OS, DBMS, Computer Networks, or OOP not explicitly listed",
      recommendation: csHits.length < 2 ? "Review OS, DBMS, CN, and OOP concepts for technical rounds." : "Good CS fundamentals coverage.",
    },
    {
      area: "Practical Dev & Tools",
      score: devScore,
      status: mkStatus(devScore),
      evidence: tools.length ? `Tools detected: ${tools.join(", ")}` : "Missing Git, Docker, testing, or CI/CD tools",
      recommendation: `For ${targetRole}, practice Git workflows, API testing, and Docker deployment.`,
    },
  ];
}

export async function getCareerDna(req, res, next) {
  try {
    const [latestResume, latestAnalysis, latestSkill] = await Promise.all([
      Resume.findOne({ userId: req.user._id }).sort({ createdAt: -1 }),
      ResumeAnalysis.findOne({ userId: req.user._id }).sort({ createdAt: -1 }),
      SkillProfile.findOne({ userId: req.user._id }).sort({ createdAt: -1 }),
    ]);

    const targetRole = req.user.targetRole || "Full Stack Developer";

    if (!latestResume) {
      return res.json({
        hasResume: false,
        targetRole,
        availableRoles: Object.keys(ROLE_CORE_MAP),
        profile: null,
      });
    }

    const allSkills = [
      ...(latestSkill?.technicalSkills || []),
      ...(latestSkill?.softSkills || []),
    ];
    const skillsSet = new Set(allSkills);
    const lower = (latestResume.rawText || "").toLowerCase();

    const skillProficiency = [];
    for (const [cat, list] of Object.entries(SKILL_CATEGORIES)) {
      for (const skill of list) {
        if (skillsSet.has(skill) || countOccurrences(lower, skill) > 0) {
          const hits = Math.max(1, countOccurrences(lower, skill));
          const level = Math.min(95, 50 + hits * 15);
          skillProficiency.push({ skill, category: cat, level });
        }
      }
    }

    const expectedForRole = ROLE_CORE_MAP[targetRole] || ROLE_CORE_MAP["Full Stack Developer"];
    const matchedRoleSkills = expectedForRole.filter(
      (s) => skillsSet.has(s) || countOccurrences(lower, s) > 0
    );
    const weakestSkills = expectedForRole.filter(
      (s) => !skillsSet.has(s) && countOccurrences(lower, s) === 0
    );
    const roleFitPct = expectedForRole.length
      ? Math.round((matchedRoleSkills.length / expectedForRole.length) * 100)
      : 0;
    const strongestSkills = [...skillProficiency]
      .sort((a, b) => b.level - a.level)
      .slice(0, 6)
      .map((s) => s.skill);

    const years = latestResume.parsedData?.experienceYears;
    const experienceLevel = years == null || years < 2 ? "Entry Level / Fresher" : years < 5 ? "Mid-Level" : "Senior";
    const primaryDomain = latestAnalysis?.predictedRoles?.[0]?.category || targetRole;
    const secondaryDomain = latestAnalysis?.predictedRoles?.[1]?.category || "Software Engineering";

    const realityCheck = buildRealityCheck(
      latestResume.rawText || "",
      skillsSet,
      latestResume.parsedData,
      targetRole
    );
    const overallDnaScore = realityCheck.length
      ? Math.round(realityCheck.reduce((sum, r) => sum + r.score, 0) / realityCheck.length)
      : 0;
    const githubSummary = await fetchGithubSummary(latestResume.parsedData?.github);

    const profile = await CareerProfile.findOneAndUpdate(
      { userId: req.user._id },
      {
        userId: req.user._id,
        targetRole,
        primaryDomain,
        secondaryDomain,
        experienceLevel,
        strongestSkills,
        weakestSkills,
        skillProficiency,
        realityCheck,
      },
      { new: true, upsert: true }
    );

    return res.json({
      hasResume: true,
      targetRole,
      availableRoles: Object.keys(ROLE_CORE_MAP),
      roleFitPct,
      matchedRoleSkills,
      overallDnaScore,
      githubSummary,
      parsedData: latestResume.parsedData,
      profile,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateTargetRole(req, res, next) {
  try {
    const { targetRole } = req.body;
    if (!targetRole || !ROLE_CORE_MAP[targetRole]) {
      return res.status(400).json({ message: "Please select a valid developer target role." });
    }
    req.user.targetRole = targetRole;
    await req.user.save();

    await UserActivity.create({
      userId: req.user._id,
      action: "Target Role Updated",
      details: `Selected target career role: ${targetRole}`,
    });

    return getCareerDna(req, res, next);
  } catch (err) {
    next(err);
  }
}
