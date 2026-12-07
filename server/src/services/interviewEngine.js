const STAGE_PLANS = {
  "Complete Mock Interview": ["Introduction", "Resume-Based", "Technical", "Problem Solving", "HR", "Conclusion"],
  "Technical Interview": ["Introduction", "Resume-Based", "Technical", "Conclusion"],
  "DSA Interview": ["Introduction", "Problem Solving", "Conclusion"],
  "Project-Based Interview": ["Introduction", "Resume-Based", "Conclusion"],
  "HR Interview": ["Introduction", "HR", "Conclusion"],
};

const ROLE_TOPICS = {
  "MERN Stack Developer": ["JavaScript", "React.js", "Node.js", "MongoDB"],
  "Frontend Developer": ["JavaScript", "React.js"],
  "Backend Developer": ["Node.js", "MongoDB", "DBMS", "Computer Networks"],
  "Java Developer": ["Java", "DBMS", "Operating Systems"],
  "Python Developer": ["Python", "DBMS", "Computer Networks"],
  "Full Stack Developer": ["JavaScript", "React.js", "Node.js", "DBMS"],
  "Software Engineer": ["JavaScript", "DBMS", "Operating Systems", "Computer Networks"],
};

const TECHNICAL_POOL = {
  JavaScript: [
    {
      difficulty: "Easy",
      question: "How do `var`, `let`, and `const` differ in scope and hoisting?",
      expectedConcepts: ["scope", "block", "hoisting", "temporal dead zone", "const"],
      idealAnswer:
        "var is function-scoped and hoisted as undefined, whereas let and const are block-scoped and remain in the temporal dead zone until initialized; const also prevents reassignment.",
    },
    {
      difficulty: "Medium",
      question: "Explain the JavaScript Event Loop and why Promises run before `setTimeout` callbacks.",
      expectedConcepts: ["call stack", "event loop", "microtask", "promise", "macrotask"],
      idealAnswer:
        "Synchronous code runs on the call stack. Once empty, the event loop drains the microtask queue (Promise callbacks) completely before picking the next task from the macrotask queue (setTimeout).",
    },
    {
      difficulty: "Hard",
      question: "How do closures work internally, and how can they accidentally cause memory leaks?",
      expectedConcepts: ["lexical", "scope", "reference", "garbage collection", "memory"],
      idealAnswer:
        "A closure preserves references to its outer lexical environment after the outer function returns. Holding large objects or DOM references inside long-lived closures prevents garbage collection.",
    },
  ],
  "React.js": [
    {
      difficulty: "Easy",
      question: "How does React manage component state, and why shouldn't you mutate state directly?",
      expectedConcepts: ["usestate", "re-render", "immutable", "reference", "virtual dom"],
      idealAnswer:
        "React uses hooks like useState to schedule updates. Mutating state directly keeps the same object reference, so React's shallow comparison skips re-rendering and reconciliation.",
    },
    {
      difficulty: "Medium",
      question: "What happens internally when React state changes? How does React update the UI?",
      expectedConcepts: ["virtual dom", "reconciliation", "diffing", "re-render", "dom"],
      idealAnswer:
        "Calling a state setter triggers a re-render to produce a new Virtual DOM tree, React diffs it against the previous tree during reconciliation, and batches only minimal mutations to the real DOM.",
    },
    {
      difficulty: "Hard",
      question: "When should you reach for `React.memo`, `useMemo`, and `useCallback`, and when do they hurt?",
      expectedConcepts: ["memoization", "referential", "props", "overhead", "re-render"],
      idealAnswer:
        "They preserve referential equality and skip expensive recalculations or child re-renders, but overusing them adds comparison and memory overhead when props change frequently.",
    },
  ],
  "Node.js": [
    {
      difficulty: "Easy",
      question: "How does Express middleware work, and what happens when you pass an argument to `next(err)`?",
      expectedConcepts: ["middleware", "request", "response", "next", "error"],
      idealAnswer:
        "Express executes middleware sequentially with req, res, and next. Calling next(err) skips normal middleware and jumps directly to the four-argument error-handling middleware.",
    },
    {
      difficulty: "Medium",
      question: "How does Node.js handle thousands of concurrent I/O requests on a single thread?",
      expectedConcepts: ["event loop", "non-blocking", "libuv", "async", "thread pool"],
      idealAnswer:
        "Node.js delegates non-blocking I/O to OS kernels or libuv's worker thread pool while the single-threaded event loop continues processing incoming requests and callbacks.",
    },
    {
      difficulty: "Hard",
      question: "How would you prevent CPU-bound tasks from blocking the Node.js event loop in production?",
      expectedConcepts: ["worker threads", "queue", "offload", "cluster", "event loop"],
      idealAnswer:
        "Offload heavy CPU work to Node Worker Threads, child processes, or a background job queue, and scale across CPU cores with clustering or horizontal replicas.",
    },
  ],
  MongoDB: [
    {
      difficulty: "Easy",
      question: "When would you embed documents in MongoDB versus referencing another collection?",
      expectedConcepts: ["embed", "reference", "one-to-many", "lookup", "atomic"],
      idealAnswer:
        "Embed tightly coupled data read together in one atomic document; reference large or unbounded one-to-many relationships to avoid hitting the 16MB document limit and update anomalies.",
    },
    {
      difficulty: "Medium",
      question: "How do compound indexes work in MongoDB, and what is the ESR (Equality, Sort, Range) rule?",
      expectedConcepts: ["index", "equality", "sort", "range", "scan"],
      idealAnswer:
        "Compound indexes store keys in field order. Ordering fields by Equality, then Sort, then Range minimizes scanned index keys and avoids in-memory sorting.",
    },
  ],
  Java: [
    {
      difficulty: "Easy",
      question: "When would you choose an Abstract Class over an Interface in Java?",
      expectedConcepts: ["abstract", "interface", "state", "multiple inheritance", "contract"],
      idealAnswer:
        "Use an abstract class when subclasses share instance state or constructor logic; use interfaces to define capability contracts across unrelated classes with multiple implementation support.",
    },
    {
      difficulty: "Medium",
      question: "How does `HashMap` work internally, and why must `hashCode()` and `equals()` stay consistent?",
      expectedConcepts: ["bucket", "hashcode", "equals", "collision", "tree"],
      idealAnswer:
        "HashMap hashes the key to locate a bucket and uses equals() to resolve collisions in linked lists or balanced red-black trees. If equal objects have different hashCodes, lookups fail.",
    },
  ],
  Python: [
    {
      difficulty: "Easy",
      question: "How do Python generators differ from lists, and when are they preferable?",
      expectedConcepts: ["yield", "lazy", "memory", "iterator", "sequence"],
      idealAnswer:
        "Generators yield one item lazily at a time using O(1) memory, whereas lists materialize every element eagerly in memory.",
    },
    {
      difficulty: "Medium",
      question: "What is the Python GIL, and how do you choose between `asyncio` and `multiprocessing`?",
      expectedConcepts: ["gil", "i/o", "cpu", "asyncio", "multiprocessing"],
      idealAnswer:
        "The Global Interpreter Lock allows one thread to execute Python bytecode at a time. Use asyncio for concurrent I/O-bound workloads and multiprocessing for parallel CPU-bound tasks.",
    },
  ],
  DBMS: [
    {
      difficulty: "Medium",
      question: "What are ACID properties in databases, and how does indexing trade off read vs write speed?",
      expectedConcepts: ["atomicity", "consistency", "isolation", "durability", "index"],
      idealAnswer:
        "ACID guarantees reliable transactions via Atomicity, Consistency, Isolation, and Durability. B-Tree indexes speed up reads using logarithmic lookups at the cost of extra storage and write overhead.",
    },
  ],
  "Operating Systems": [
    {
      difficulty: "Medium",
      question: "Explain the difference between a process and a thread, and what causes a deadlock.",
      expectedConcepts: ["memory", "thread", "context switch", "mutual exclusion", "circular wait"],
      idealAnswer:
        "Processes have isolated address spaces, while threads share memory within a process for cheaper context switches. Deadlocks occur when mutual exclusion, hold-and-wait, no preemption, and circular wait all hold.",
    },
  ],
  "Computer Networks": [
    {
      difficulty: "Medium",
      question: "Walk through what happens during a TCP 3-way handshake and why HTTPS adds a TLS handshake.",
      expectedConcepts: ["syn", "ack", "tls", "encryption", "certificate"],
      idealAnswer:
        "TCP establishes a reliable connection via SYN, SYN-ACK, and ACK packets. HTTPS adds a TLS handshake to verify the server certificate and negotiate symmetric session keys for encrypted traffic.",
    },
  ],
};

const DSA_POOL = [
  {
    difficulty: "Easy",
    question: "How would you detect if an array contains duplicate elements in O(n) time, and what is the space trade-off?",
    expectedConcepts: ["hash set", "o(n)", "space", "lookup", "duplicate"],
    idealAnswer:
      "Iterate through the array while inserting elements into a HashSet; if an element already exists, return true. This achieves O(n) time at the cost of O(n) auxiliary space.",
  },
  {
    difficulty: "Medium",
    question: "How do you detect a cycle in a linked list using O(1) extra space?",
    expectedConcepts: ["two pointer", "slow", "fast", "o(1)", "cycle"],
    idealAnswer:
      "Use Floyd's slow and fast pointers advancing by 1 and 2 steps. If a cycle exists, the pointers will meet inside the loop using O(1) space and O(n) time.",
  },
  {
    difficulty: "Hard",
    question: "How would you design an LRU Cache supporting O(1) `get` and `put` operations?",
    expectedConcepts: ["hash map", "doubly linked list", "o(1)", "evict", "capacity"],
    idealAnswer:
      "Combine a HashMap for O(1) key lookup with a Doubly Linked List to move accessed nodes to the head and evict the least-recently-used tail node in O(1) time.",
  },
];

const HR_POOL = [
  {
    difficulty: "Easy",
    question: "What would you say are your biggest technical strength and one area you are actively improving?",
    expectedConcepts: ["strength", "improve", "learning", "example", "project"],
    idealAnswer:
      "State a concrete technical strength backed by a project example, plus an honest improvement area with specific steps you are taking to close that gap.",
  },
  {
    difficulty: "Medium",
    question: "Tell me about a time you faced a tight deadline or tough bug in a team project. How did you handle it?",
    expectedConcepts: ["situation", "debug", "communicate", "priority", "outcome"],
    idealAnswer:
      "Use the STAR structure: describe the situation, how you isolated the bug or prioritized tasks, communicated with teammates, and delivered a measurable outcome.",
  },
  {
    difficulty: "Medium",
    question: "Where do you see your engineering growth over the next 2 years, and why are you interested in this role?",
    expectedConcepts: ["growth", "ownership", "impact", "role", "skills"],
    idealAnswer:
      "Connect your current skills and passion for building reliable systems with the role's responsibilities and your goal to take deeper architectural ownership.",
  },
];

export function getStagePlan(interviewType) {
  return STAGE_PLANS[interviewType] || STAGE_PLANS["Complete Mock Interview"];
}

export function extractResumeContext(resumeDoc, skillProfile, jobDescription = "") {
  const raw = resumeDoc?.rawText || "";
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 18);

  const projectLines = lines.filter((l) =>
    /(built|developed|created|engineered|designed|project|api|app|platform)/i.test(l)
  );
  const topSkills = [
    ...(skillProfile?.technicalSkills || []),
    ...(resumeDoc?.parsedData?.sectionsFound || []),
  ].slice(0, 8);

  const jdTokens = (jobDescription || "")
    .toLowerCase()
    .match(/\b(react|node\.js|express|mongodb|sql|python|java|docker|typescript|aws|dsa|rest)\b/g);

  return {
    skills: [...new Set([...(skillProfile?.technicalSkills || []), ...(jdTokens || [])])].slice(0, 8),
    projectSnippet: projectLines[0] || "",
    education: resumeDoc?.parsedData?.education?.[0] || "",
    rawHint: topSkills.join(", "),
  };
}

function stepDifficulty(current, band) {
  const order = ["Easy", "Medium", "Hard"];
  const idx = order.indexOf(current);
  if (band === "strong" && idx < 2) return order[idx + 1];
  if (band === "incorrect" && idx > 0) return order[idx - 1];
  return current;
}

function pickUnused(pool, askedSet, difficulty) {
  const sameDiff = pool.filter((q) => q.difficulty === difficulty && !askedSet.has(q.question));
  if (sameDiff.length) return sameDiff[0];
  const anyDiff = pool.filter((q) => !askedSet.has(q.question));
  return anyDiff[0] || null;
}

export function buildIntroQuestion({ targetRole, experienceLevel, targetCompany }) {
  return {
    stage: "Introduction",
    category: "Introduction",
    difficulty: "Easy",
    questionType: "primary",
    question: `Hi, I'm Aarav Mehta, Senior Technical Interviewer. Thanks for joining today's ${targetRole} interview${
      targetCompany && targetCompany !== "General Tech" ? ` for ${targetCompany}` : ""
    }. To start, could you introduce yourself, your educational background, and the main technologies you've worked with (${experienceLevel})?`,
    expectedConcepts: ["background", "projects", "skills", "education", "experience"],
    idealAnswer:
      "A clear, structured introduction covering educational background, primary tech stack, key projects built, and alignment with the target role.",
  };
}

export function generateNextQuestion({ session, resumeContext, askedQuestions, lastAnswerEval }) {
  const askedSet = new Set(askedQuestions.map((q) => q.question));
  const stages = session.stagePlan?.length ? session.stagePlan : getStagePlan(session.interviewType);
  const currentStage = session.currentStage || stages[0];
  const stageCount = askedQuestions.filter((q) => q.stage === currentStage).length;
  const lastQ = askedQuestions[askedQuestions.length - 1];

  const band = lastAnswerEval?.rubric?.band || "strong";
  const missing = lastAnswerEval?.missing_concepts || [];
  const nextDiff = stepDifficulty(session.currentDifficulty || session.difficulty, band);

  // Adaptive follow-up / clarification inside active stage (max 1 follow-up per primary question)
  if (
    lastQ &&
    lastQ.questionType === "primary" &&
    currentStage !== "Introduction" &&
    currentStage !== "Conclusion" &&
    (band === "partial" || band === "incorrect") &&
    missing.length > 0 &&
    stageCount < 3
  ) {
    const concept = missing[0];
    const followQuestion =
      band === "partial"
        ? `Let's explore that a bit further. You touched on the basics—how does ${concept} fit into this, and why does it matter in practice?`
        : `Let me clarify what I'm looking for here. Could you explain the role of ${concept} in your own words?`;

    if (!askedSet.has(followQuestion)) {
      return {
        done: false,
        nextStage: currentStage,
        nextDifficulty: nextDiff,
        transitionNote:
          band === "partial"
            ? "Okay, good start."
            : "Let's slow down and clarify one core piece.",
        questionObj: {
          stage: currentStage,
          category: lastQ.category,
          difficulty: nextDiff,
          questionType: band === "partial" ? "follow_up" : "clarification",
          question: followQuestion,
          expectedConcepts: missing.slice(0, 3),
          idealAnswer: lastQ.idealAnswer,
        },
      };
    }
  }

  // Decide whether to advance stage
  const maxPerStage = currentStage === "Introduction" ? 1 : 2;
  let targetStage = currentStage;
  if (stageCount >= maxPerStage) {
    const currIdx = stages.indexOf(currentStage);
    targetStage = stages[currIdx + 1] || "Conclusion";
  }

  if (targetStage === "Conclusion") {
    return { done: true, nextStage: "Conclusion", nextDifficulty: nextDiff };
  }

  let candidateQ = null;
  let transitionNote =
    band === "dont_know"
      ? "No problem at all—let's move on."
      : band === "strong"
      ? "Solid explanation. Let's move forward."
      : "Thanks for sharing. Let's continue.";

  if (targetStage === "Resume-Based") {
    const stack = resumeContext.skills.slice(0, 4).join(", ") || session.targetRole;
    const proj = resumeContext.projectSnippet;
    const q1 = proj
      ? `On your resume, you mentioned: "${proj.slice(0, 110)}". Walk me through the architecture, why you chose ${stack}, and one technical challenge you solved.`
      : `Looking at your background with ${stack}, describe the most complex project you've built—its architecture, database design, and trade-offs you made.`;
    const q2 = `If that project had to handle 10x more concurrent users or traffic, what bottlenecks would appear first and how would you redesign it?`;

    if (!askedSet.has(q1)) {
      candidateQ = {
        stage: "Resume-Based",
        category: "Project Architecture",
        difficulty: nextDiff,
        questionType: "primary",
        question: q1,
        expectedConcepts: ["architecture", "database", "api", "trade-off", "challenge"],
        idealAnswer:
          "Clear explanation of system components, why the tech stack fit the requirements, how data flows end-to-end, and a concrete engineering bottleneck resolved.",
      };
    } else if (!askedSet.has(q2)) {
      candidateQ = {
        stage: "Resume-Based",
        category: "Scalability & Trade-offs",
        difficulty: nextDiff,
        questionType: "primary",
        question: q2,
        expectedConcepts: ["caching", "index", "bottleneck", "scaling", "latency"],
        idealAnswer:
          "Identify database query or single-node CPU bottlenecks and propose indexing, caching (Redis), pagination, and horizontal scaling trade-offs.",
      };
    }
  } else if (targetStage === "Technical") {
    const topics = ROLE_TOPICS[session.targetRole] || ROLE_TOPICS["Full Stack Developer"];
    for (const topic of topics) {
      const pool = TECHNICAL_POOL[topic] || [];
      const picked = pickUnused(pool, askedSet, nextDiff);
      if (picked) {
        candidateQ = { stage: "Technical", category: topic, questionType: "primary", ...picked };
        break;
      }
    }
  } else if (targetStage === "Problem Solving") {
    const picked = pickUnused(DSA_POOL, askedSet, nextDiff);
    if (picked) {
      candidateQ = { stage: "Problem Solving", category: "DSA", questionType: "primary", ...picked };
    }
  } else if (targetStage === "HR") {
    const picked = pickUnused(HR_POOL, askedSet, nextDiff);
    if (picked) {
      candidateQ = { stage: "HR", category: "Behavioral & HR", questionType: "primary", ...picked };
    }
  }

  if (!candidateQ) {
    return { done: true, nextStage: "Conclusion", nextDifficulty: nextDiff };
  }

  return {
    done: false,
    nextStage: targetStage,
    nextDifficulty: nextDiff,
    transitionNote,
    questionObj: candidateQ,
  };
}

export function buildFinalReportPayload(answers, questions, session) {
  const avg = (arr) =>
    arr.length ? Math.round(arr.reduce((s, a) => s + a.score, 0) / arr.length) : 0;

  const techAns = answers.filter((a) => a.stage === "Technical");
  const dsaAns = answers.filter((a) => a.stage === "Problem Solving");
  const projAns = answers.filter((a) => a.stage === "Resume-Based");
  const hrAns = answers.filter((a) => a.stage === "HR" || a.stage === "Introduction");

  const overallScore = avg(answers);
  const communication = answers.length
    ? Math.round(
        answers.reduce((s, a) => s + (a.evaluation?.clarity || a.score), 0) / answers.length
      )
    : 0;

  const strongAnswers = answers.filter((a) => a.score >= 70).length;
  const weakAnswers = answers.filter((a) => a.score >= 40 && a.score < 70).length;
  const incorrectAnswers = answers.filter((a) => a.score < 40).length;

  const missingConcepts = [...new Set(answers.flatMap((a) => a.missingConcepts || []))];
  const recommendedTopics = [
    ...new Set(
      answers
        .filter((a) => a.score < 70)
        .map((a) => {
          const q = questions.find((item) => String(item._id) === String(a.questionId));
          return q?.category || a.stage;
        })
    ),
  ];

  const improvementPlan = [];
  if (missingConcepts.length) {
    improvementPlan.push(`Revise missing core concepts: ${missingConcepts.slice(0, 6).join(", ")}.`);
  }
  if (weakAnswers + incorrectAnswers > 0) {
    improvementPlan.push("Practice explaining concepts with concrete examples and trade-offs.");
  }
  if ((projAns.length && avg(projAns) < 70) || session.interviewType === "Project-Based Interview") {
    improvementPlan.push("Prepare clear architecture, database schema, and scaling explanations for your projects.");
  }
  if (!improvementPlan.length) {
    improvementPlan.push("Strong performance across stages. Try Hard difficulty or Complete Mock Interview next.");
  }

  return {
    categoryScores: {
      technical: avg(techAns) || overallScore,
      problemSolving: avg(dsaAns) || overallScore,
      communication,
      projectUnderstanding: avg(projAns) || overallScore,
      hr: avg(hrAns) || overallScore,
    },
    overallScore,
    questionsAnswered: answers.length,
    strongAnswers,
    weakAnswers,
    incorrectAnswers,
    missingConcepts,
    strengths: strongAnswers > 0 ? [`Delivered ${strongAnswers} strong answer(s) with clear technical alignment.`] : [],
    weaknesses:
      missingConcepts.length > 0
        ? [`Missed key concepts such as ${missingConcepts.slice(0, 4).join(", ")}.`]
        : [],
    recommendedTopics,
    improvementPlan,
  };
}
