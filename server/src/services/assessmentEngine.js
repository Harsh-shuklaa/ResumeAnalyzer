// Role-specific & Core CS Question Bank with difficulty levels

export const QUESTION_BANK = [
  // ---- JavaScript ----
  {
    questionId: "js-1",
    topic: "JavaScript",
    skillTag: "JavaScript",
    difficulty: "easy",
    type: "mcq",
    prompt: "What is the behavior of `let` and `const` variables before their declaration line?",
    options: [
      "They are initialized as undefined",
      "They remain in the Temporal Dead Zone and throw a ReferenceError",
      "They are hoisted to the global window object",
      "They evaluate to null",
    ],
    correctIndex: 1,
  },
  {
    questionId: "js-2",
    topic: "JavaScript",
    skillTag: "JavaScript",
    difficulty: "medium",
    type: "mcq",
    prompt: "What is a closure in JavaScript?",
    options: [
      "A syntax error when a bracket is unclosed",
      "A function bundled with references to its surrounding lexical environment",
      "A way to terminate an async promise early",
      "A method to freeze an object's properties",
    ],
    correctIndex: 1,
  },
  {
    questionId: "js-3",
    topic: "JavaScript",
    skillTag: "JavaScript",
    difficulty: "hard",
    type: "mcq",
    prompt: "Which queue does the JavaScript Event Loop drain immediately after the Call Stack empties?",
    options: [
      "Macrotask / Timer Queue (setTimeout)",
      "Microtask Queue (Promise callbacks / queueMicrotask)",
      "I/O Polling Queue",
      "Animation Frame Queue",
    ],
    correctIndex: 1,
  },

  // ---- React & Frontend ----
  {
    questionId: "react-1",
    topic: "React",
    skillTag: "React",
    difficulty: "easy",
    type: "mcq",
    prompt: "Why does React require a unique `key` prop when rendering a list of elements?",
    options: [
      "To apply CSS styles automatically",
      "To help reconciliation identify which items changed, were added, or removed",
      "To bind click handlers",
      "To encrypt component props",
    ],
    correctIndex: 1,
  },
  {
    questionId: "react-2",
    topic: "React",
    skillTag: "React",
    difficulty: "medium",
    type: "mcq",
    prompt: "Which hook should you use to memoize an expensive derived calculation across renders?",
    options: ["useEffect", "useRef", "useMemo", "useState"],
    correctIndex: 2,
  },
  {
    questionId: "react-3",
    topic: "React",
    skillTag: "React",
    difficulty: "hard",
    type: "mcq",
    prompt: "What happens if an object or function created inline in render is passed to a `useEffect` dependency array?",
    options: [
      "useEffect runs only once on mount",
      "useEffect re-runs on every render because the reference changes",
      "React throws a compile error",
      "State updates are batched indefinitely",
    ],
    correctIndex: 1,
  },
  {
    questionId: "htmlcss-1",
    topic: "HTML & CSS",
    skillTag: "HTML",
    difficulty: "easy",
    type: "mcq",
    prompt: "Which CSS layout model is best suited for two-dimensional (rows AND columns) page layouts?",
    options: ["Float", "CSS Grid", "Inline-block", "Position absolute"],
    correctIndex: 1,
  },
  {
    questionId: "ts-1",
    topic: "TypeScript",
    skillTag: "TypeScript",
    difficulty: "medium",
    type: "mcq",
    prompt: "What is the key difference between `unknown` and `any` in TypeScript?",
    options: [
      "They are identical",
      "`unknown` requires type narrowing before operations, while `any` disables type checking",
      "`any` only works for primitives",
      "`unknown` is deprecated in TypeScript 5",
    ],
    correctIndex: 1,
  },

  // ---- Node.js / Express / Backend ----
  {
    questionId: "node-1",
    topic: "Node.js & Express",
    skillTag: "Node.js",
    difficulty: "easy",
    type: "mcq",
    prompt: "Which HTTP status code indicates that a new resource was successfully created by a POST request?",
    options: ["200 OK", "201 Created", "204 No Content", "401 Unauthorized"],
    correctIndex: 1,
  },
  {
    questionId: "node-2",
    topic: "Node.js & Express",
    skillTag: "Express",
    difficulty: "medium",
    type: "mcq",
    prompt: "What happens when you call `next(err)` inside an Express.js route handler?",
    options: [
      "It restarts the Node server",
      "It skips remaining normal routes and invokes error-handling middleware",
      "It automatically retries the database query",
      "It sends a 200 response",
    ],
    correctIndex: 1,
  },
  {
    questionId: "node-3",
    topic: "Authentication & APIs",
    skillTag: "REST APIs",
    difficulty: "hard",
    type: "mcq",
    prompt: "Why should passwords be hashed with bcrypt/argon2 instead of SHA-256?",
    options: [
      "SHA-256 cannot hash strings longer than 32 chars",
      "bcrypt/argon2 are intentionally slow and salted, resisting brute-force and rainbow table attacks",
      "bcrypt is reversible for password recovery",
      "SHA-256 only works in Python",
    ],
    correctIndex: 1,
  },

  // ---- Databases (MongoDB & SQL) ----
  {
    questionId: "db-1",
    topic: "MongoDB",
    skillTag: "MongoDB",
    difficulty: "medium",
    type: "mcq",
    prompt: "In a multi-tenant Express + MongoDB API, how do you enforce ownership on a user's resource?",
    options: [
      "Filter queries with `{ _id: req.params.id, userId: req.user._id }`",
      "Only hide the ID on the frontend",
      "Disable MongoDB indexes",
      "Store all users in one shared array",
    ],
    correctIndex: 0,
  },
  {
    questionId: "db-2",
    topic: "DBMS & SQL",
    skillTag: "DBMS",
    difficulty: "medium",
    type: "mcq",
    prompt: "Which SQL clause filters groups created by `GROUP BY`?",
    options: ["WHERE", "HAVING", "ORDER BY", "DISTINCT"],
    correctIndex: 1,
  },
  {
    questionId: "db-3",
    topic: "DBMS & SQL",
    skillTag: "DBMS",
    difficulty: "hard",
    type: "mcq",
    prompt: "What does a database B-Tree index trade off to speed up `SELECT` queries?",
    options: [
      "It removes ACID compliance",
      "Extra disk space and slightly slower `INSERT`/`UPDATE`/`DELETE` writes",
      "It prevents primary keys from working",
      "It disables joins",
    ],
    correctIndex: 1,
  },

  // ---- DSA ----
  {
    questionId: "dsa-1",
    topic: "DSA",
    skillTag: "DSA",
    difficulty: "easy",
    type: "mcq",
    prompt: "What is the average time complexity of looking up a key in a HashMap / Hash Table?",
    options: ["O(n)", "O(log n)", "O(1)", "O(n log n)"],
    correctIndex: 2,
  },
  {
    questionId: "dsa-2",
    topic: "DSA",
    skillTag: "DSA",
    difficulty: "medium",
    type: "mcq",
    prompt: "Which data structure is used by Breadth-First Search (BFS) on a graph?",
    options: ["Stack", "Queue", "Min-Heap", "Trie"],
    correctIndex: 1,
  },
  {
    questionId: "dsa-3",
    topic: "DSA",
    skillTag: "DSA",
    difficulty: "hard",
    type: "mcq",
    prompt: "What is the time complexity of Binary Search on a sorted array of N elements?",
    options: ["O(N)", "O(log N)", "O(N log N)", "O(1)"],
    correctIndex: 1,
  },

  // ---- Core CS (OOP, OS, CN) ----
  {
    questionId: "cs-oop-1",
    topic: "OOP",
    skillTag: "OOP",
    difficulty: "easy",
    type: "mcq",
    prompt: "Which OOP principle allows a subclass to provide a specific implementation of a method defined in its parent class?",
    options: ["Encapsulation", "Polymorphism (Method Overriding)", "Abstraction", "Composition"],
    correctIndex: 1,
  },
  {
    questionId: "cs-os-1",
    topic: "Operating Systems",
    skillTag: "Operating Systems",
    difficulty: "medium",
    type: "mcq",
    prompt: "Which of the following is NOT one of the four Coffman conditions required for a deadlock?",
    options: ["Mutual Exclusion", "Hold and Wait", "Preemption Allowed", "Circular Wait"],
    correctIndex: 2,
  },
  {
    questionId: "cs-cn-1",
    topic: "Computer Networks",
    skillTag: "Computer Networks",
    difficulty: "medium",
    type: "mcq",
    prompt: "Why does TCP use a 3-way handshake (SYN, SYN-ACK, ACK) before sending application data?",
    options: [
      "To encrypt HTTP headers",
      "To synchronize sequence numbers and establish a reliable bidirectional connection",
      "To resolve DNS names",
      "To compress packets",
    ],
    correctIndex: 1,
  },

  // ---- Python & AI/ML ----
  {
    questionId: "py-1",
    topic: "Python",
    skillTag: "Python",
    difficulty: "medium",
    type: "mcq",
    prompt: "Why do Python generators (`yield`) use less memory than returning a full list?",
    options: [
      "They compress strings automatically",
      "They produce items lazily one at a time on demand",
      "They run on the GPU",
      "They skip garbage collection",
    ],
    correctIndex: 1,
  },
  {
    questionId: "ml-1",
    topic: "Machine Learning",
    skillTag: "Python",
    difficulty: "medium",
    type: "mcq",
    prompt: "Why should `StandardScaler` or `TfidfVectorizer` be fit inside a Cross-Validation Pipeline?",
    options: [
      "To increase training time",
      "To prevent test-set data leakage into training folds",
      "To delete missing values",
      "To increase dataset size",
    ],
    correctIndex: 1,
  },
  {
    questionId: "ml-2",
    topic: "Machine Learning",
    skillTag: "Python",
    difficulty: "hard",
    type: "mcq",
    prompt: "Why is F1-score preferred over Accuracy on imbalanced classification datasets?",
    options: [
      "Accuracy can look high by predicting only the majority class while missing minority positives",
      "F1-score only measures training speed",
      "Accuracy cannot exceed 50%",
      "F1-score requires unsupervised clustering",
    ],
    correctIndex: 0,
  },

  // ---- Java ----
  {
    questionId: "java-1",
    topic: "Java",
    skillTag: "Java",
    difficulty: "medium",
    type: "mcq",
    prompt: "Why is `String` immutable in Java?",
    options: [
      "To prevent loops from modifying characters",
      "For String Pool caching, thread safety, and security (e.g., classloading/URLs)",
      "Because Java lacks garbage collection",
      "To make arrays faster",
    ],
    correctIndex: 1,
  },
  {
    questionId: "java-2",
    topic: "Java",
    skillTag: "Java",
    difficulty: "hard",
    type: "mcq",
    prompt: "What happens if two equal objects (`a.equals(b) == true`) return different `hashCode()` values?",
    options: [
      "Java throws a compile error",
      "Hash-based collections like `HashMap` and `HashSet` will fail to locate the object",
      "Garbage collection deletes both objects",
      "Polymorphism stops working",
    ],
    correctIndex: 1,
  },

  // ---- Tools & DevOps ----
  {
    questionId: "git-1",
    topic: "Git & GitHub",
    skillTag: "Git",
    difficulty: "easy",
    type: "mcq",
    prompt: "What is the main difference between `git fetch` and `git pull`?",
    options: [
      "`git fetch` downloads remote changes without merging; `git pull` fetches and merges/rebases into the current branch",
      "`git pull` deletes local branches",
      "`git fetch` pushes commits to origin",
      "They are aliases for the exact same command",
    ],
    correctIndex: 0,
  },
  {
    questionId: "docker-1",
    topic: "Docker & DevOps",
    skillTag: "Docker",
    difficulty: "medium",
    type: "mcq",
    prompt: "What is the purpose of a multi-stage `Dockerfile`?",
    options: [
      "To run multiple databases in one container",
      "To separate build dependencies from the final runtime image, keeping the image small and secure",
      "To replace Kubernetes",
      "To disable port mapping",
    ],
    correctIndex: 1,
  },
];

const ROLE_TOPIC_PRIORITY = {
  "MERN Stack Developer": ["JavaScript", "React", "Node.js & Express", "Authentication & APIs", "MongoDB", "DSA", "Git & GitHub"],
  "Frontend Developer": ["HTML & CSS", "JavaScript", "React", "TypeScript", "DSA", "Git & GitHub"],
  "Backend Developer": ["JavaScript", "Node.js & Express", "Authentication & APIs", "MongoDB", "DBMS & SQL", "DSA", "Docker & DevOps", "Operating Systems"],
  "Full Stack Developer": ["JavaScript", "React", "Node.js & Express", "MongoDB", "DBMS & SQL", "DSA", "OOP", "Git & GitHub"],
  "Java Developer": ["Java", "OOP", "DBMS & SQL", "DSA", "Operating Systems", "Computer Networks", "Git & GitHub"],
  "Software Engineer": ["DSA", "OOP", "DBMS & SQL", "Operating Systems", "Computer Networks", "JavaScript", "Python", "Git & GitHub"],
  "Python Developer": ["Python", "DBMS & SQL", "DSA", "OOP", "Docker & DevOps", "Git & GitHub"],
  "Data Analyst": ["Python", "DBMS & SQL", "Machine Learning", "DSA"],
  "AI/ML Engineer": ["Python", "Machine Learning", "DSA", "DBMS & SQL", "Docker & DevOps"],
  "DevOps Engineer": ["Docker & DevOps", "Git & GitHub", "Operating Systems", "Computer Networks", "Python"],
};

export function getQuestionBankMap() {
  return Object.fromEntries(QUESTION_BANK.map((q) => [q.questionId, q]));
}

export function buildInitialAssessment(targetRole = "Full Stack Developer", selfAssessedSkills = []) {
  const priorities = ROLE_TOPIC_PRIORITY[targetRole] || ROLE_TOPIC_PRIORITY["Full Stack Developer"];
  const selfSkillSet = new Set(selfAssessedSkills.map((s) => s.skillName?.toLowerCase()));

  // Score each question by relevance to target role + user's self-assessed skills
  const scored = QUESTION_BANK.map((q) => {
    const topicIdx = priorities.indexOf(q.topic);
    let weight = topicIdx >= 0 ? 100 - topicIdx * 8 : 15;
    if (selfSkillSet.has(q.skillTag.toLowerCase())) weight += 12;
    return { q, weight };
  });

  scored.sort((a, b) => b.weight - a.weight);

  // Pick up to 10 diverse questions across relevant topics and difficulties
  const selected = [];
  const topicCounts = {};
  for (const { q } of scored) {
    if (selected.length >= 10) break;
    const count = topicCounts[q.topic] || 0;
    if (count >= 2) continue;
    selected.push({
      questionId: q.questionId,
      topic: q.topic,
      skillTag: q.skillTag,
      difficulty: q.difficulty,
      type: q.type,
      prompt: q.prompt,
      options: q.options,
    });
    topicCounts[q.topic] = count + 1;
  }

  return selected;
}

export function evaluateAssessment({ assessment, answers = {}, selfAssessedSkills = [] }) {
  const bankMap = getQuestionBankMap();
  let correctCount = 0;
  const topicStats = {};
  const skillStats = {};

  for (const q of assessment.questions || []) {
    const fullQ = bankMap[q.questionId];
    if (!fullQ) continue;
    const selectedIdx = answers[q.questionId];
    const isCorrect = Number(selectedIdx) === fullQ.correctIndex;
    if (isCorrect) correctCount += 1;

    if (!topicStats[fullQ.topic]) topicStats[fullQ.topic] = { correct: 0, total: 0 };
    topicStats[fullQ.topic].total += 1;
    if (isCorrect) topicStats[fullQ.topic].correct += 1;

    const tag = fullQ.skillTag || fullQ.topic;
    if (!skillStats[tag]) skillStats[tag] = { correct: 0, total: 0 };
    skillStats[tag].total += 1;
    if (isCorrect) skillStats[tag].correct += 1;
  }

  const totalQuestions = assessment.questions?.length || 1;
  const scorePct = Math.round((correctCount / totalQuestions) * 100);

  const topicBreakdown = Object.entries(topicStats).map(([topic, stat]) => ({
    topic,
    correct: stat.correct,
    total: stat.total,
    scorePct: Math.round((stat.correct / stat.total) * 100),
  }));

  const strongTopics = topicBreakdown.filter((t) => t.scorePct >= 75).map((t) => t.topic);
  const revisionTopics = topicBreakdown
    .filter((t) => t.scorePct >= 50 && t.scorePct < 75)
    .map((t) => t.topic);
  const weakTopics = topicBreakdown.filter((t) => t.scorePct < 50).map((t) => t.topic);

  // Determine unknown topics from role priorities not covered in strong/revision
  const roleTopics = ROLE_TOPIC_PRIORITY[assessment.targetRole] || [];
  const assessedTopicSet = new Set(topicBreakdown.map((t) => t.topic));
  const unknownTopics = roleTopics.filter((t) => !assessedTopicSet.has(t));

  // Compare self-assessed skills vs assessment-verified scores
  const selfVsVerified = [];
  const selfMap = new Map(
    selfAssessedSkills.map((s) => [s.skillName?.toLowerCase(), s])
  );

  for (const [skill, stat] of Object.entries(skillStats)) {
    const pct = Math.round((stat.correct / stat.total) * 100);
    const verifiedLevel =
      pct >= 85 ? "Advanced" : pct >= 60 ? "Intermediate" : pct > 0 ? "Beginner" : "Not Started";
    const selfEntry = selfMap.get(skill.toLowerCase());
    const selfLevel = selfEntry?.selfLevel || "Unreported";

    let gapStatus = "Aligned";
    if (selfLevel === "Unreported") {
      gapStatus = "Discovered";
    } else if (
      (selfLevel === "Advanced" && pct < 65) ||
      (selfLevel === "Intermediate" && pct < 45)
    ) {
      gapStatus = "Overestimated";
    } else if (
      (selfLevel === "Beginner" && pct >= 75) ||
      (selfLevel === "Intermediate" && pct >= 90)
    ) {
      gapStatus = "Underestimated";
    }

    selfVsVerified.push({
      skill,
      selfLevel,
      verifiedLevel,
      scorePct: pct,
      gapStatus,
    });
  }

  const recommendations = [];
  if (weakTopics.length > 0) {
    recommendations.push(
      `Focus on foundational revision in: ${weakTopics.join(", ")}.`
    );
  }
  if (revisionTopics.length > 0) {
    recommendations.push(
      `Strengthen medium-level problem solving in: ${revisionTopics.join(", ")}.`
    );
  }
  const overestimated = selfVsVerified
    .filter((s) => s.gapStatus === "Overestimated")
    .map((s) => s.skill);
  if (overestimated.length > 0) {
    recommendations.push(
      `Assessment indicates gaps in self-rated skills (${overestimated.join(", ")}). Your roadmap will include targeted practice.`
    );
  }
  if (scorePct >= 80) {
    recommendations.push(
      "Strong core readiness! Your roadmap will fast-track fundamentals and focus on advanced projects & interview prep."
    );
  }

  return {
    scorePct,
    correctCount,
    totalQuestions,
    topicBreakdown,
    strongTopics,
    weakTopics,
    unknownTopics,
    revisionTopics,
    selfVsVerified,
    skillConfidence: scorePct,
    weakAreas: [...weakTopics, ...revisionTopics],
    recommendations,
  };
}
