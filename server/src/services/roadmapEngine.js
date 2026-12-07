import CareerRoadmap from "../models/CareerRoadmap.js";
import RoadmapPhase from "../models/RoadmapPhase.js";
import LearningModule from "../models/LearningModule.js";
import LearningTask from "../models/LearningTask.js";
import LearningProgress from "../models/LearningProgress.js";
import Skill from "../models/Skill.js";

// Structured curriculum blueprints per role
const ROLE_BLUEPRINTS = {
  "MERN Stack Developer": [
    {
      title: "Programming Fundamentals & Modern JS",
      description: "Master JavaScript internals, ES6+, asynchronous programming, and clean code patterns.",
      modules: [
        {
          title: "JavaScript Core, Scope & Closures",
          skillTag: "JavaScript",
          difficulty: "Beginner",
          estimatedMinutes: 90,
          whyItMatters: "Closures, hoisting, and lexical scope power React hooks, callbacks, and module patterns.",
          concepts: ["Execution Context", "Hoisting & TDZ", "Lexical Scope", "Closures", "this binding"],
          practicalTasks: ["Implement a debounce utility using closures", "Build a private counter module"],
          commonMistakes: ["Confusing var function scope with let/const block scope", "Losing `this` context in callbacks"],
          interviewQuestions: ["Explain closures with a real-world use case.", "What is the Temporal Dead Zone?"],
          completionCriteria: ["Pass JS Fundamentals mini-check", "Complete closure coding task"],
        },
        {
          title: "Asynchronous JS: Promises, Async/Await & Event Loop",
          skillTag: "JavaScript",
          difficulty: "Intermediate",
          estimatedMinutes: 120,
          whyItMatters: "Every API call, database query, and file operation in MERN relies on non-blocking async code.",
          concepts: ["Call Stack", "Microtask vs Macrotask Queue", "Promises", "Promise.all", "async/await error handling"],
          practicalTasks: ["Fetch parallel endpoints with Promise.allSettled", "Write a retry wrapper with exponential backoff"],
          commonMistakes: ["Forgetting try/catch around await", "Sequential awaits inside loops instead of Promise.all"],
          interviewQuestions: ["Trace execution order of setTimeout vs Promise.then.", "How does Promise.race differ from Promise.any?"],
          completionCriteria: ["Build async data fetcher with error handling"],
        },
      ],
    },
    {
      title: "Data Structures & Algorithms",
      description: "Master each DSA topic step-by-step with curated LeetCode & GeeksforGeeks problems.",
      modules: [
        {
          title: "Arrays",
          skillTag: "DSA",
          difficulty: "Beginner",
          estimatedMinutes: 120,
          whyItMatters: "Arrays are the most frequently asked topic in fresher coding rounds.",
          concepts: ["Prefix Sum", "Kadane's Algorithm", "In-place Traversal", "Intervals"],
          practicalTasks: ["Solve 5 core Array problems on LeetCode"],
          commonMistakes: ["Off-by-one index errors", "Mutating array while iterating"],
          interviewQuestions: ["Kadane's Algorithm", "Merge Intervals"],
          completionCriteria: ["Complete all Array problems"],
        },
        {
          title: "Strings",
          skillTag: "DSA",
          difficulty: "Beginner",
          estimatedMinutes: 100,
          whyItMatters: "String manipulation & pattern matching appear in almost every online assessment.",
          concepts: ["Character Frequency", "Palindromes", "StringBuilder / Immutability"],
          practicalTasks: ["Solve 5 core String problems on LeetCode"],
          commonMistakes: ["O(n^2) string concatenation inside loops"],
          interviewQuestions: ["Longest Palindromic Substring", "Valid Anagram"],
          completionCriteria: ["Complete all String problems"],
        },
        {
          title: "Hashing & Maps",
          skillTag: "DSA",
          difficulty: "Beginner",
          estimatedMinutes: 100,
          whyItMatters: "HashMaps turn O(n^2) brute force lookups into O(n) optimal solutions.",
          concepts: ["HashMap", "HashSet", "Frequency Counting", "Prefix Sum + Map"],
          practicalTasks: ["Solve 5 Hashing problems"],
          commonMistakes: ["Ignoring hash collisions or worst-case space"],
          interviewQuestions: ["Two Sum", "Group Anagrams", "Subarray Sum Equals K"],
          completionCriteria: ["Complete all Hashing problems"],
        },
        {
          title: "Sorting Algorithms",
          skillTag: "DSA",
          difficulty: "Beginner",
          estimatedMinutes: 90,
          whyItMatters: "Sorting is the prerequisite for greedy algorithms, intervals, and binary search.",
          concepts: ["Merge Sort", "Quick Sort", "Insertion Sort", "Dutch National Flag"],
          practicalTasks: ["Implement Merge Sort & Quick Sort"],
          commonMistakes: ["Choosing bad pivot in Quick Sort causing O(n^2)"],
          interviewQuestions: ["Merge Sort vs Quick Sort stability & space"],
          completionCriteria: ["Complete all Sorting problems"],
        },
        {
          title: "Binary Search",
          skillTag: "DSA",
          difficulty: "Intermediate",
          estimatedMinutes: 100,
          whyItMatters: "O(log n) search on sorted arrays and monotonic answer spaces.",
          concepts: ["Binary Search", "Lower/Upper Bound", "Rotated Sorted Array", "Search on Answer"],
          practicalTasks: ["Solve 4 Binary Search problems"],
          commonMistakes: ["Integer overflow in (low + high) / 2", "Infinite loop on mid update"],
          interviewQuestions: ["Search in Rotated Sorted Array", "Find Peak Element"],
          completionCriteria: ["Complete all Binary Search problems"],
        },
        {
          title: "Two Pointers",
          skillTag: "DSA",
          difficulty: "Intermediate",
          estimatedMinutes: 90,
          whyItMatters: "Reduces O(n^2) pair/triplet searches to O(n) with O(1) extra space.",
          concepts: ["Opposite-End Pointers", "Fast & Slow Pointers", "Sorted Array Triplets"],
          practicalTasks: ["Solve 4 Two Pointer problems"],
          commonMistakes: ["Forgetting to skip duplicate elements in 3Sum"],
          interviewQuestions: ["3Sum", "Container With Most Water"],
          completionCriteria: ["Complete all Two Pointer problems"],
        },
        {
          title: "Sliding Window",
          skillTag: "DSA",
          difficulty: "Intermediate",
          estimatedMinutes: 90,
          whyItMatters: "Core pattern for contiguous subarray and substring optimization problems.",
          concepts: ["Fixed Window", "Variable Window", "Window Shrink Condition"],
          practicalTasks: ["Solve 4 Sliding Window problems"],
          commonMistakes: ["Forgetting to shrink window when condition breaks"],
          interviewQuestions: ["Longest Substring Without Repeating Characters"],
          completionCriteria: ["Complete all Sliding Window problems"],
        },
        {
          title: "Linked List",
          skillTag: "DSA",
          difficulty: "Intermediate",
          estimatedMinutes: 100,
          whyItMatters: "Tests pointer manipulation, in-place reversal, and cycle detection.",
          concepts: ["In-place Reversal", "Floyd's Cycle Detection", "Dummy Head Node"],
          practicalTasks: ["Solve 4 Linked List problems"],
          commonMistakes: ["Losing next pointer during reversal", "Null pointer dereference"],
          interviewQuestions: ["Reverse Linked List", "Detect Cycle in Linked List"],
          completionCriteria: ["Complete all Linked List problems"],
        },
        {
          title: "Stack & Queue",
          skillTag: "DSA",
          difficulty: "Intermediate",
          estimatedMinutes: 100,
          whyItMatters: "Monotonic stacks, expression parsing, and LRU cache are interview favorites.",
          concepts: ["LIFO/FIFO", "Monotonic Stack", "Deque", "LRU Cache"],
          practicalTasks: ["Solve 4 Stack & Queue problems"],
          commonMistakes: ["Popping from an empty stack"],
          interviewQuestions: ["Valid Parentheses", "Next Greater Element", "LRU Cache"],
          completionCriteria: ["Complete all Stack & Queue problems"],
        },
        {
          title: "Trees",
          skillTag: "DSA",
          difficulty: "Intermediate",
          estimatedMinutes: 120,
          whyItMatters: "Recursive DFS, level-order BFS, and BST properties appear in product interviews.",
          concepts: ["Preorder/Inorder/Postorder", "Level Order BFS", "BST Validation", "LCA"],
          practicalTasks: ["Solve 4 Binary Tree & BST problems"],
          commonMistakes: ["Forgetting null base case in tree recursion"],
          interviewQuestions: ["Level Order Traversal", "Validate BST"],
          completionCriteria: ["Complete all Tree problems"],
        },
        {
          title: "Graphs",
          skillTag: "DSA",
          difficulty: "Intermediate",
          estimatedMinutes: 140,
          whyItMatters: "BFS, DFS, topological sort, and shortest-path algorithms.",
          concepts: ["Adjacency List", "Grid DFS/BFS", "Cycle Detection", "Topological Sort"],
          practicalTasks: ["Solve 4 Graph problems"],
          commonMistakes: ["Forgetting visited set in Graph traversal"],
          interviewQuestions: ["Number of Islands", "Course Schedule"],
          completionCriteria: ["Complete all Graph problems"],
        },
      ],
    },
    {
      title: "Frontend Development with React",
      description: "Separate deep-dive modules for HTML, CSS, React Core, and Performance.",
      modules: [
        {
          title: "HTML & Semantic Web",
          skillTag: "HTML",
          difficulty: "Beginner",
          estimatedMinutes: 60,
          whyItMatters: "Semantic HTML, forms, and ARIA accessibility are the foundation of web UIs.",
          concepts: ["Semantic Tags", "Forms & Validation", "SEO Meta Tags", "ARIA Accessibility"],
          practicalTasks: ["Practice Semantic HTML & Forms"],
          commonMistakes: ["Using div soup instead of semantic tags"],
          interviewQuestions: ["Why do semantic tags matter for SEO and accessibility?"],
          completionCriteria: ["Complete HTML topics"],
        },
        {
          title: "CSS, Flexbox & Grid",
          skillTag: "CSS",
          difficulty: "Beginner",
          estimatedMinutes: 90,
          whyItMatters: "Flexbox, Grid, and responsive breakpoints power every modern interface.",
          concepts: ["Box Model", "Flexbox", "CSS Grid", "Media Queries", "Specificity"],
          practicalTasks: ["Practice Flexbox & Grid layouts"],
          commonMistakes: ["Fixed pixel widths breaking mobile viewports"],
          interviewQuestions: ["Flexbox vs CSS Grid: when to use each?"],
          completionCriteria: ["Complete CSS topics"],
        },
        {
          title: "React Core, State & Hooks",
          skillTag: "React",
          difficulty: "Intermediate",
          estimatedMinutes: 120,
          whyItMatters: "Component lifecycle, useState, useEffect, and reconciliation drive React apps.",
          concepts: ["Virtual DOM & Keys", "useState Batching", "useEffect Cleanup", "Context API"],
          practicalTasks: ["Practice React Core & Hooks"],
          commonMistakes: ["Missing useEffect cleanup or stale dependency arrays"],
          interviewQuestions: ["How does React reconciliation work?"],
          completionCriteria: ["Complete React Core topics"],
        },
        {
          title: "React Performance & Routing",
          skillTag: "React",
          difficulty: "Advanced",
          estimatedMinutes: 120,
          whyItMatters: "Memoization, code splitting, and clean routing keep large React apps fast.",
          concepts: ["React.memo", "useMemo & useCallback", "Lazy Loading", "React Router"],
          practicalTasks: ["Practice React Performance & Routing"],
          commonMistakes: ["Overusing useMemo on cheap computations"],
          interviewQuestions: ["useMemo vs useCallback trade-offs"],
          completionCriteria: ["Complete React Performance topics"],
        },
      ],
    },
    {
      title: "Backend Development (Node.js & Express)",
      description: "Separate modules for Node.js internals, Express middleware, REST APIs, and JWT Auth.",
      modules: [
        {
          title: "Node.js & Event Loop",
          skillTag: "Node.js",
          difficulty: "Intermediate",
          estimatedMinutes: 90,
          whyItMatters: "Understanding libuv, streams, and non-blocking I/O is core to Node.js.",
          concepts: ["Event Loop Phases", "libuv Thread Pool", "Streams & Buffers", "Worker Threads"],
          practicalTasks: ["Practice Node.js internals"],
          commonMistakes: ["Blocking the event loop with synchronous CPU work"],
          interviewQuestions: ["How does Node handle concurrent I/O on a single thread?"],
          completionCriteria: ["Complete Node.js topics"],
        },
        {
          title: "Express.js & Middleware",
          skillTag: "Express",
          difficulty: "Intermediate",
          estimatedMinutes: 90,
          whyItMatters: "Middleware pipelines and centralized error handling structure every Express API.",
          concepts: ["Express Router", "Middleware Chain", "next(err)", "CORS & Helmet"],
          practicalTasks: ["Practice Express middleware & error handling"],
          commonMistakes: ["Swallowing async errors without next(err)"],
          interviewQuestions: ["How does Express error-handling middleware work?"],
          completionCriteria: ["Complete Express topics"],
        },
        {
          title: "REST API Design & Security",
          skillTag: "REST APIs",
          difficulty: "Intermediate",
          estimatedMinutes: 90,
          whyItMatters: "Consistent status codes, pagination, and rate limiting make APIs production-safe.",
          concepts: ["HTTP Methods & Status Codes", "Pagination", "Rate Limiting", "Input Validation"],
          practicalTasks: ["Practice REST API design"],
          commonMistakes: ["Returning 200 OK on validation failures"],
          interviewQuestions: ["PUT vs PATCH and idempotency"],
          completionCriteria: ["Complete REST API topics"],
        },
        {
          title: "Authentication & JWT",
          skillTag: "REST APIs",
          difficulty: "Advanced",
          estimatedMinutes: 90,
          whyItMatters: "Password hashing, JWT verification, and RBAC protect user data.",
          concepts: ["bcrypt Hashing", "JWT Access & Refresh Tokens", "RBAC", "Ownership Checks"],
          practicalTasks: ["Practice Auth & JWT security"],
          commonMistakes: ["Trusting client-sent userId instead of req.user._id"],
          interviewQuestions: ["How do refresh tokens and JWT rotation work?"],
          completionCriteria: ["Complete Auth & JWT topics"],
        },
      ],
    },
    {
      title: "Database Engineering (MongoDB)",
      description: "Model schemas, optimize queries with indexes, and write aggregation pipelines.",
      modules: [
        {
          title: "MongoDB Schema Design, CRUD & Indexing",
          skillTag: "MongoDB",
          difficulty: "Intermediate",
          estimatedMinutes: 120,
          whyItMatters: "Proper schema embedding vs referencing and indexing determine app scalability.",
          concepts: ["Embedding vs Referencing", "Mongoose Schemas", "Compound Indexes", "Aggregation Pipeline"],
          practicalTasks: ["Design a relational schema in MongoDB with indexes", "Write an aggregation summary query"],
          commonMistakes: ["Unbounded arrays inside documents", "Missing indexes on frequently queried foreign keys"],
          interviewQuestions: ["When should you embed vs reference in MongoDB?"],
          completionCriteria: ["Implement indexed Mongoose models and aggregation query"],
        },
      ],
    },
    {
      title: "Full Stack Capstone Projects",
      description: "Apply your stack by building and analyzing real-world full-stack applications.",
      modules: [
        {
          title: "Project: Secure MERN Authentication & Task Platform",
          skillTag: "Express",
          difficulty: "Intermediate",
          estimatedMinutes: 240,
          isProjectModule: true,
          whyItMatters: "Hiring managers evaluate production-style architecture, auth, validation, and documentation.",
          concepts: ["Full-stack integration", "Protected routes", "Error handling", "Clean README"],
          practicalTasks: ["Build user auth + CRUD dashboard", "Push to GitHub & analyze in Project Analyzer"],
          commonMistakes: ["Committing .env secrets", "No README setup instructions"],
          interviewQuestions: ["Walk me through the architecture and auth flow of your project."],
          completionCriteria: ["User registration & login", "Password hashing", "JWT auth", "Protected routes", "Project Analyzer score >= 70%"],
          projectSpec: {
            objective: "Build and deploy a production-ready MERN authentication and resource management app.",
            requiredTech: ["React", "Node.js", "Express", "MongoDB", "JWT", "Tailwind CSS"],
            milestones: ["Design Mongoose schemas", "Build Auth + CRUD APIs", "Connect React UI", "Write README & tests"],
            expectedFeatures: ["Registration & Login", "Password Hashing", "JWT Protected Routes", "Input Validation", "Error Handling"],
          },
        },
      ],
    },
    {
      title: "Core CS & Interview Readiness",
      description: "Separate deep-dive modules for OS, DBMS, Computer Networks, and Mock Interviews.",
      modules: [
        {
          title: "Operating Systems",
          skillTag: "OS",
          difficulty: "Intermediate",
          estimatedMinutes: 90,
          whyItMatters: "Process management, threads, deadlocks, and virtual memory are tested in technical rounds.",
          concepts: ["Process vs Thread", "CPU Scheduling", "Deadlocks", "Paging & Virtual Memory"],
          practicalTasks: ["Study core OS interview topics"],
          commonMistakes: ["Confusing concurrency with parallelism"],
          interviewQuestions: ["Process vs Thread", "4 conditions for Deadlock"],
          completionCriteria: ["Review all OS topics"],
        },
        {
          title: "DBMS",
          skillTag: "DBMS",
          difficulty: "Intermediate",
          estimatedMinutes: 75,
          whyItMatters: "Transactions, ACID, normalization, and B-Tree indexing are asked in almost every round.",
          concepts: ["ACID Properties", "Normalization (1NF–BCNF)", "B-Tree Indexing", "Concurrency Control"],
          practicalTasks: ["Study core DBMS concepts"],
          commonMistakes: ["Confusing 3NF with BCNF"],
          interviewQuestions: ["Explain ACID properties", "Why do indexes speed up reads?"],
          completionCriteria: ["Review all DBMS topics"],
        },
        {
          title: "SQL",
          skillTag: "SQL",
          difficulty: "Intermediate",
          estimatedMinutes: 75,
          whyItMatters: "Writing joins, aggregations, and window functions is mandatory for backend & full-stack roles.",
          concepts: ["INNER/LEFT/SELF Joins", "GROUP BY & HAVING", "Window Functions", "Subqueries"],
          practicalTasks: ["Practice SQL problems on LeetCode & GFG"],
          commonMistakes: ["Filtering aggregated rows with WHERE instead of HAVING"],
          interviewQuestions: ["INNER vs LEFT JOIN", "Second Highest Salary query"],
          completionCriteria: ["Complete all SQL problems"],
        },
        {
          title: "Computer Networks",
          skillTag: "CN",
          difficulty: "Intermediate",
          estimatedMinutes: 90,
          whyItMatters: "Every web developer must know HTTP/HTTPS, TCP/IP, DNS, and TLS.",
          concepts: ["OSI vs TCP/IP", "3-Way Handshake", "HTTP/HTTPS & TLS", "DNS Resolution"],
          practicalTasks: ["Study core Computer Networks topics"],
          commonMistakes: ["Not understanding TCP vs UDP trade-offs"],
          interviewQuestions: ["What happens when you type a URL in the browser?"],
          completionCriteria: ["Review all CN topics"],
        },
        {
          title: "Mock Interviews & Assessments",
          skillTag: "Git",
          difficulty: "Advanced",
          estimatedMinutes: 90,
          whyItMatters: "Practice under realistic interview conditions before real company rounds.",
          concepts: ["STAR behavioral answers", "Project architecture walkthrough", "Readiness Testing"],
          practicalTasks: ["Complete AI Mock Interviews & Readiness Tests"],
          commonMistakes: ["Listing responsibilities instead of measurable impact"],
          interviewQuestions: ["Tell me about a challenging bug you solved."],
          completionCriteria: ["Complete mock interview & readiness test"],
        },
      ],
    },
  ],
};

// Build blueprints for other roles dynamically reusing shared quality structure
function getBlueprintForRole(targetRole) {
  if (ROLE_BLUEPRINTS[targetRole]) return ROLE_BLUEPRINTS[targetRole];

  const lower = (targetRole || "").toLowerCase();
  if (lower.includes("frontend")) {
    return [
      ROLE_BLUEPRINTS["MERN Stack Developer"][0],
      ROLE_BLUEPRINTS["MERN Stack Developer"][2],
      {
        title: "TypeScript & Frontend Architecture",
        description: "Add static typing, state management, and performance optimization.",
        modules: [
          {
            title: "TypeScript for React Applications",
            skillTag: "TypeScript",
            difficulty: "Intermediate",
            estimatedMinutes: 120,
            whyItMatters: "TypeScript catches bugs at compile time and is standard in modern frontend teams.",
            concepts: ["Interfaces vs Types", "Generics", "Type Narrowing", "Typed Props & Hooks"],
            practicalTasks: ["Convert a React component module to strict TypeScript"],
            commonMistakes: ["Overusing `any` instead of proper interfaces"],
            interviewQuestions: ["Difference between `unknown` and `any`?", "Generics use cases"],
            completionCriteria: ["Build a strictly typed form & API hook"],
          },
        ],
      },
      ROLE_BLUEPRINTS["MERN Stack Developer"][1],
      ROLE_BLUEPRINTS["MERN Stack Developer"][6],
    ];
  }

  if (lower.includes("backend")) {
    return [
      ROLE_BLUEPRINTS["MERN Stack Developer"][0],
      ROLE_BLUEPRINTS["MERN Stack Developer"][3],
      ROLE_BLUEPRINTS["MERN Stack Developer"][4],
      ROLE_BLUEPRINTS["MERN Stack Developer"][1],
      {
        title: "Containerization & Production Deployment",
        description: "Package backend services with Docker and automated testing.",
        modules: [
          {
            title: "Docker, Environment Config & API Testing",
            skillTag: "Docker",
            difficulty: "Intermediate",
            estimatedMinutes: 120,
            whyItMatters: "Reproducible containers and automated tests are expected for backend roles.",
            concepts: ["Dockerfile", "Docker Compose", "Integration Testing", "Logging"],
            practicalTasks: ["Dockerize an Express/FastAPI service with healthchecks"],
            commonMistakes: ["Running containers as root or leaking secrets in image layers"],
            interviewQuestions: ["How do multi-stage Docker builds work?"],
            completionCriteria: ["Build and run containerized API locally"],
          },
        ],
      },
      ROLE_BLUEPRINTS["MERN Stack Developer"][6],
    ];
  }

  if (lower.includes("python") || lower.includes("ai") || lower.includes("ml") || lower.includes("data")) {
    return [
      {
        title: "Python & Data Foundations",
        description: "Master Pythonic patterns, OOP, data structures, and SQL.",
        modules: [
          {
            title: "Pythonic Patterns, Generators & OOP",
            skillTag: "Python",
            difficulty: "Beginner",
            estimatedMinutes: 120,
            whyItMatters: "Clean Python is the backbone of backend APIs, data pipelines, and ML systems.",
            concepts: ["List/Dict Comprehensions", "Generators & Iterators", "Decorators", "Type Hints", "OOP"],
            practicalTasks: ["Build a streaming CSV parser using generators"],
            commonMistakes: ["Mutable default arguments in functions"],
            interviewQuestions: ["How do generators save memory?", "Explain Python's GIL"],
            completionCriteria: ["Complete Pythonic utility module"],
          },
          {
            title: "SQL, DBMS & Data Modeling",
            skillTag: "DBMS",
            difficulty: "Intermediate",
            estimatedMinutes: 120,
            whyItMatters: "SQL proficiency is mandatory for both Python backend and Data/ML roles.",
            concepts: ["Joins", "GROUP BY & HAVING", "Window Functions", "Indexing"],
            practicalTasks: ["Write 10 analytical SQL queries with joins and window functions"],
            commonMistakes: ["Using WHERE instead of HAVING for aggregate filters"],
            interviewQuestions: ["RANK vs DENSE_RANK vs ROW_NUMBER"],
            completionCriteria: ["Solve 10 SQL query exercises"],
          },
        ],
      },
      {
        title: lower.includes("data") || lower.includes("ai") || lower.includes("ml")
          ? "Machine Learning & Applied Modeling"
          : "FastAPI, REST Services & Async Workers",
        description: "Build real-world Python services and predictive pipelines.",
        modules: [
          {
            title: lower.includes("data") || lower.includes("ai") || lower.includes("ml")
              ? "Feature Engineering, Scikit-learn & Evaluation"
              : "FastAPI, Pydantic Validation & REST APIs",
            skillTag: "Python",
            difficulty: "Intermediate",
            estimatedMinutes: 180,
            whyItMatters: "Production-grade validation and leakage-free pipelines separate juniors from pros.",
            concepts: lower.includes("data") || lower.includes("ai") || lower.includes("ml")
              ? ["Train/Test Split", "Cross-Validation Pipelines", "Precision/Recall/F1", "TF-IDF & Embeddings"]
              : ["FastAPI Routers", "Pydantic Models", "Dependency Injection", "Async Endpoints"],
            practicalTasks: ["Build and evaluate an end-to-end pipeline or FastAPI service"],
            commonMistakes: ["Data leakage before cross-validation split"],
            interviewQuestions: ["Why use F1 over accuracy on imbalanced data?"],
            completionCriteria: ["Deploy working endpoint or model evaluation report"],
          },
        ],
      },
      ROLE_BLUEPRINTS["MERN Stack Developer"][1],
      ROLE_BLUEPRINTS["MERN Stack Developer"][6],
    ];
  }

  if (lower.includes("java")) {
    return [
      {
        title: "Core Java & OOP Mastery",
        description: "Master Java collections, streams, generics, and concurrency.",
        modules: [
          {
            title: "Java Collections, Streams & JVM Internals",
            skillTag: "Java",
            difficulty: "Intermediate",
            estimatedMinutes: 150,
            whyItMatters: "Collections and equals/hashCode contracts are heavily tested in Java interviews.",
            concepts: ["String Pool", "equals & hashCode", "HashMap internals", "Streams API", "Multithreading"],
            practicalTasks: ["Implement a thread-safe LRU cache in Java"],
            commonMistakes: ["Overriding equals() without hashCode()"],
            interviewQuestions: ["How does HashMap handle collisions in Java 8+?"],
            completionCriteria: ["Complete Java Collections coding lab"],
          },
        ],
      },
      ROLE_BLUEPRINTS["MERN Stack Developer"][1],
      ROLE_BLUEPRINTS["MERN Stack Developer"][4],
      ROLE_BLUEPRINTS["MERN Stack Developer"][6],
    ];
  }

  if (lower.includes("devops")) {
    return [
      {
        title: "Linux, Git & Networking Foundations",
        description: "Master shell scripting, process management, and TCP/IP networking.",
        modules: [
          {
            title: "Linux CLI, Processes & Networking",
            skillTag: "Operating Systems",
            difficulty: "Beginner",
            estimatedMinutes: 120,
            whyItMatters: "Every cloud server and container runs on Linux.",
            concepts: ["Permissions & Processes", "Shell Scripting", "DNS, HTTP, TLS", "SSH"],
            practicalTasks: ["Write a bash health-check & log rotation script"],
            commonMistakes: ["Ignoring file permissions or exit codes in scripts"],
            interviewQuestions: ["How do you debug a slow or unreachable service on Linux?"],
            completionCriteria: ["Complete Linux & networking lab"],
          },
        ],
      },
      {
        title: "Docker, CI/CD & Orchestration",
        description: "Containerize apps and automate build/test/deploy pipelines.",
        modules: [
          {
            title: "Docker Multi-Stage Builds & GitHub Actions",
            skillTag: "Docker",
            difficulty: "Intermediate",
            estimatedMinutes: 150,
            whyItMatters: "Automated CI/CD and lean containers are core DevOps deliverables.",
            concepts: ["Multi-stage Dockerfiles", "Docker Compose", "CI/CD Workflows", "Observability"],
            practicalTasks: ["Containerize a full-stack app and configure a CI workflow"],
            commonMistakes: ["Storing secrets in Dockerfiles or workflow YAML"],
            interviewQuestions: ["How do you minimize Docker image size?"],
            completionCriteria: ["Working multi-container setup + CI pipeline"],
          },
        ],
      },
      ROLE_BLUEPRINTS["MERN Stack Developer"][6],
    ];
  }

  // Default Full Stack / Software Engineer blueprint
  return ROLE_BLUEPRINTS["MERN Stack Developer"];
}

export async function generatePersonalizedRoadmap({
  userId,
  profile,
  latestAssessment,
  targetRoleOverride,
}) {
  const targetRole =
    targetRoleOverride ||
    profile?.customTargetRole ||
    profile?.targetRole ||
    "Full Stack Developer";

  const dailyHours = profile?.learningPreferences?.dailyHours || 2;
  const targetMonths = profile?.learningPreferences?.targetMonths || 3;

  // Build map of verified skill scores from latest assessment
  const verifiedSkillMap = new Map();
  for (const item of latestAssessment?.selfVsVerified || []) {
    verifiedSkillMap.set(item.skill.toLowerCase(), item);
  }
  const weakTopicsSet = new Set((latestAssessment?.weakTopics || []).map((t) => t.toLowerCase()));
  const revisionTopicsSet = new Set((latestAssessment?.revisionTopics || []).map((t) => t.toLowerCase()));

  // Build map of self-assessed skills
  const selfSkillMap = new Map();
  for (const s of profile?.selfAssessedSkills || []) {
    selfSkillMap.set(s.skillName.toLowerCase(), s.selfLevel);
  }

  // Archive previous active roadmaps
  const prevLatest = await CareerRoadmap.findOne({ userId }).sort({ roadmapVersion: -1 });
  const nextVersion = (prevLatest?.roadmapVersion || 0) + 1;
  await CareerRoadmap.updateMany(
    { userId, status: "active" },
    { $set: { status: "archived" } }
  );

  const blueprint = getBlueprintForRole(targetRole);
  const skippedMasteredTopics = [];
  const adaptedFromSkills = Array.from(selfSkillMap.keys());

  // Compute total hours first
  let totalMinutesAll = 0;
  const preparedPhases = blueprint.map((phaseBp, pIdx) => {
    const modules = phaseBp.modules.map((mod, mIdx) => {
      const skillKey = (mod.skillTag || "").toLowerCase();
      const verified = verifiedSkillMap.get(skillKey);
      const selfLevel = selfSkillMap.get(skillKey);

      let status = pIdx === 0 && mIdx === 0 ? "in_progress" : "available";
      let adjustedMinutes = mod.estimatedMinutes || 90;

      // Evidence-based adaptation:
      // Only mark as completed if verified >= 80% AND self-assessed Intermediate/Advanced
      if (verified && verified.scorePct >= 80 && (selfLevel === "Intermediate" || selfLevel === "Advanced")) {
        status = "completed";
        skippedMasteredTopics.push(mod.title);
      } else if (
        (verified && verified.scorePct < 50) ||
        weakTopicsSet.has(skillKey)
      ) {
        // Weak area: needs extra practice time
        adjustedMinutes = Math.round(adjustedMinutes * 1.25);
        status = "available";
      } else if (revisionTopicsSet.has(skillKey)) {
        status = "needs_revision";
      }

      totalMinutesAll += status === "completed" ? 0 : adjustedMinutes;

      return {
        ...mod,
        sequence: mIdx + 1,
        estimatedMinutes: adjustedMinutes,
        status,
      };
    });

    const completedCount = modules.filter((m) => m.status === "completed").length;
    const totalCount = modules.length;
    const phaseProgress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
    const phaseMinutes = modules.reduce((sum, m) => sum + m.estimatedMinutes, 0);
    const phaseHours = Math.max(1, Math.round(phaseMinutes / 60));
    const estDays = Math.max(1, Math.ceil(phaseHours / dailyHours));

    let phaseStatus = "available";
    if (completedCount === totalCount && totalCount > 0) {
      phaseStatus = "completed";
    } else if (modules.some((m) => m.status === "in_progress") || completedCount > 0) {
      phaseStatus = "in_progress";
    } else if (modules.some((m) => m.status === "needs_revision")) {
      phaseStatus = "needs_revision";
    }

    return {
      title: phaseBp.title,
      description: phaseBp.description,
      sequence: pIdx + 1,
      estimatedHours: phaseHours,
      estimatedDuration: estDays <= 7 ? `${estDays} days` : `${Math.ceil(estDays / 7)} weeks`,
      totalTasks: totalCount,
      completedTasks: completedCount,
      progress: phaseProgress,
      status: phaseStatus,
      modules,
    };
  });

const TOPIC_QUESTIONS_BANK = [
  {
    match: /^arrays$/i,
    items: [
      { title: "Best Time to Buy and Sell Stock", difficulty: "Beginner", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock/", studyUrl: "https://www.geeksforgeeks.org/best-time-to-buy-and-sell-stock/" },
      { title: "Move Zeroes (In-place Two Pointer)", difficulty: "Beginner", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/move-zeroes/", studyUrl: "https://www.geeksforgeeks.org/move-zeroes-end-array/" },
      { title: "Maximum Subarray (Kadane's Algorithm)", difficulty: "Intermediate", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/maximum-subarray/", studyUrl: "https://www.geeksforgeeks.org/largest-sum-contiguous-subarray/" },
      { title: "Rotate Array by K Steps", difficulty: "Intermediate", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/rotate-array/", studyUrl: "https://www.geeksforgeeks.org/array-rotation/" },
      { title: "Product of Array Except Self", difficulty: "Advanced", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/product-of-array-except-self/", studyUrl: "https://www.geeksforgeeks.org/a-product-array-puzzle/" },
      { title: "Merge Intervals & Trapping Rain Water", difficulty: "Advanced", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/merge-intervals/", studyUrl: "https://www.geeksforgeeks.org/merging-intervals/" },
    ],
  },
  {
    match: /^strings$/i,
    items: [
      { title: "Valid Palindrome (Two Pointers)", difficulty: "Beginner", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/valid-palindrome/", studyUrl: "https://www.geeksforgeeks.org/c-program-check-given-string-palindrome/" },
      { title: "Longest Common Prefix", difficulty: "Beginner", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/longest-common-prefix/", studyUrl: "https://www.geeksforgeeks.org/longest-common-prefix-using-sorting/" },
      { title: "Reverse Words in a String", difficulty: "Intermediate", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/reverse-words-in-a-string/", studyUrl: "https://www.geeksforgeeks.org/reverse-words-in-a-given-string/" },
      { title: "String to Integer (atoi)", difficulty: "Intermediate", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/string-to-integer-atoi/", studyUrl: "https://www.geeksforgeeks.org/write-your-own-atoi/" },
      { title: "Longest Palindromic Substring", difficulty: "Advanced", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/longest-palindromic-substring/", studyUrl: "https://www.geeksforgeeks.org/longest-palindromic-substring/" },
      { title: "Minimum Window Substring", difficulty: "Advanced", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/minimum-window-substring/", studyUrl: "https://www.geeksforgeeks.org/find-the-smallest-window-in-a-string-containing-all-characters-of-another-string/" },
    ],
  },
  {
    match: /hashing/i,
    items: [
      { title: "Two Sum (HashMap O(n))", difficulty: "Beginner", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/two-sum/", studyUrl: "https://www.geeksforgeeks.org/check-if-pair-with-given-sum-exists-in-array/" },
      { title: "Contains Duplicate & Valid Anagram", difficulty: "Beginner", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/valid-anagram/", studyUrl: "https://www.geeksforgeeks.org/check-whether-two-strings-are-anagram-of-each-other/" },
      { title: "Group Anagrams", difficulty: "Intermediate", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/group-anagrams/", studyUrl: "https://www.geeksforgeeks.org/given-a-sequence-of-words-print-all-anagrams-together/" },
      { title: "Top K Frequent Elements", difficulty: "Intermediate", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/top-k-frequent-elements/", studyUrl: "https://www.geeksforgeeks.org/find-k-numbers-occurrences-given-array/" },
      { title: "Subarray Sum Equals K (Prefix + Map)", difficulty: "Advanced", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/subarray-sum-equals-k/", studyUrl: "https://www.geeksforgeeks.org/number-subarrays-sum-exactly-equal-k/" },
      { title: "Longest Consecutive Sequence", difficulty: "Advanced", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/longest-consecutive-sequence/", studyUrl: "https://www.geeksforgeeks.org/longest-consecutive-subsequence/" },
    ],
  },
  {
    match: /^sorting/i,
    items: [
      { title: "Bubble, Selection & Insertion Sort", difficulty: "Beginner", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/problems/insertion-sort/1", studyUrl: "https://www.geeksforgeeks.org/sorting-algorithms/" },
      { title: "Sort Colors (Dutch National Flag)", difficulty: "Beginner", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/sort-colors/", studyUrl: "https://www.geeksforgeeks.org/sort-an-array-of-0s-1s-and-2s/" },
      { title: "Merge Sort (Divide & Conquer)", difficulty: "Intermediate", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/sort-an-array/", studyUrl: "https://www.geeksforgeeks.org/merge-sort/" },
      { title: "Quick Sort & Partitioning", difficulty: "Intermediate", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/problems/quick-sort/1", studyUrl: "https://www.geeksforgeeks.org/quick-sort/" },
      { title: "Kth Largest Element in an Array", difficulty: "Advanced", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/kth-largest-element-in-an-array/", studyUrl: "https://www.geeksforgeeks.org/kth-largest-element-in-an-array/" },
      { title: "Count Inversions (Merge Sort Pattern)", difficulty: "Advanced", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/problems/inversion-of-array-1587115620/1", studyUrl: "https://www.geeksforgeeks.org/inversion-count-in-array-using-merge-sort/" },
    ],
  },
  {
    match: /^binary search$/i,
    items: [
      { title: "Binary Search (Iterative & Recursive)", difficulty: "Beginner", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/binary-search/", studyUrl: "https://www.geeksforgeeks.org/binary-search/" },
      { title: "Search Insert Position (Lower Bound)", difficulty: "Beginner", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/search-insert-position/", studyUrl: "https://www.geeksforgeeks.org/implement-lower-bound/" },
      { title: "Find First and Last Position of Element", difficulty: "Intermediate", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/", studyUrl: "https://www.geeksforgeeks.org/find-first-and-last-positions-of-an-element-in-a-sorted-array/" },
      { title: "Search in Rotated Sorted Array", difficulty: "Intermediate", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/search-in-rotated-sorted-array/", studyUrl: "https://www.geeksforgeeks.org/search-an-element-in-a-sorted-and-pivoted-array/" },
      { title: "Find Peak Element & Koko Eating Bananas", difficulty: "Advanced", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/koko-eating-bananas/", studyUrl: "https://www.geeksforgeeks.org/find-a-peak-in-a-given-array/" },
      { title: "Median of Two Sorted Arrays", difficulty: "Advanced", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/median-of-two-sorted-arrays/", studyUrl: "https://www.geeksforgeeks.org/median-of-two-sorted-arrays-of-different-sizes/" },
    ],
  },
  {
    match: /^two pointers$/i,
    items: [
      { title: "Remove Duplicates from Sorted Array", difficulty: "Beginner", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/remove-duplicates-from-sorted-array/", studyUrl: "https://www.geeksforgeeks.org/remove-duplicates-sorted-array/" },
      { title: "Two Sum II (Input Array Is Sorted)", difficulty: "Beginner", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/", studyUrl: "https://www.geeksforgeeks.org/two-pointers-technique/" },
      { title: "3Sum (Sorted Two Pointers)", difficulty: "Intermediate", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/3sum/", studyUrl: "https://www.geeksforgeeks.org/find-a-triplet-that-sum-to-a-given-value/" },
      { title: "Container With Most Water", difficulty: "Intermediate", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/container-with-most-water/", studyUrl: "https://www.geeksforgeeks.org/container-with-most-water/" },
      { title: "Trapping Rain Water (Two Pointers O(1))", difficulty: "Advanced", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/trapping-rain-water/", studyUrl: "https://www.geeksforgeeks.org/trapping-rain-water/" },
    ],
  },
  {
    match: /^sliding window$/i,
    items: [
      { title: "Maximum Average Subarray I", difficulty: "Beginner", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/maximum-average-subarray-i/", studyUrl: "https://www.geeksforgeeks.org/window-sliding-technique/" },
      { title: "Minimum Size Subarray Sum", difficulty: "Intermediate", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/minimum-size-subarray-sum/", studyUrl: "https://www.geeksforgeeks.org/minimum-length-subarray-sum-greater-given-value/" },
      { title: "Longest Substring Without Repeating Characters", difficulty: "Intermediate", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/longest-substring-without-repeating-characters/", studyUrl: "https://www.geeksforgeeks.org/length-of-the-longest-substring-without-repeating-characters/" },
      { title: "Max Consecutive Ones III", difficulty: "Intermediate", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/max-consecutive-ones-iii/", studyUrl: "https://www.geeksforgeeks.org/window-sliding-technique/" },
      { title: "Sliding Window Maximum (Deque)", difficulty: "Advanced", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/sliding-window-maximum/", studyUrl: "https://www.geeksforgeeks.org/sliding-window-maximum-maximum-of-all-subarrays-of-size-k/" },
    ],
  },
  {
    match: /^linked list$/i,
    items: [
      { title: "Middle of the Linked List", difficulty: "Beginner", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/middle-of-the-linked-list/", studyUrl: "https://www.geeksforgeeks.org/write-a-c-function-to-print-the-middle-of-the-linked-list/" },
      { title: "Reverse Linked List", difficulty: "Beginner", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/reverse-linked-list/", studyUrl: "https://www.geeksforgeeks.org/reverse-a-linked-list/" },
      { title: "Linked List Cycle (Floyd's Slow/Fast)", difficulty: "Intermediate", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/linked-list-cycle/", studyUrl: "https://www.geeksforgeeks.org/detect-loop-in-a-linked-list/" },
      { title: "Merge Two Sorted Lists", difficulty: "Intermediate", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/merge-two-sorted-lists/", studyUrl: "https://www.geeksforgeeks.org/merge-two-sorted-linked-lists/" },
      { title: "Copy List with Random Pointer", difficulty: "Advanced", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/copy-list-with-random-pointer/", studyUrl: "https://www.geeksforgeeks.org/a-linked-list-with-next-and-arbit-pointer/" },
    ],
  },
  {
    match: /^stack & queue$/i,
    items: [
      { title: "Valid Parentheses (Stack)", difficulty: "Beginner", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/valid-parentheses/", studyUrl: "https://www.geeksforgeeks.org/check-for-balanced-parentheses-in-an-expression/" },
      { title: "Implement Queue using Stacks", difficulty: "Beginner", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/implement-queue-using-stacks/", studyUrl: "https://www.geeksforgeeks.org/queue-using-stacks/" },
      { title: "Next Greater Element I (Monotonic Stack)", difficulty: "Intermediate", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/next-greater-element-i/", studyUrl: "https://www.geeksforgeeks.org/next-greater-element/" },
      { title: "Min Stack (O(1) getMin)", difficulty: "Intermediate", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/min-stack/", studyUrl: "https://www.geeksforgeeks.org/design-a-stack-that-supports-getmin-in-o1-time-and-o1-extra-space/" },
      { title: "LRU Cache (HashMap + Doubly Linked List)", difficulty: "Advanced", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/lru-cache/", studyUrl: "https://www.geeksforgeeks.org/lru-cache-implementation/" },
      { title: "Largest Rectangle in Histogram", difficulty: "Advanced", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/largest-rectangle-in-histogram/", studyUrl: "https://www.geeksforgeeks.org/largest-rectangular-area-in-a-histogram-using-stack/" },
    ],
  },
  {
    match: /^trees$/i,
    items: [
      { title: "Inorder, Preorder & Postorder Traversals", difficulty: "Beginner", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/binary-tree-inorder-traversal/", studyUrl: "https://www.geeksforgeeks.org/tree-traversals-inorder-preorder-and-postorder/" },
      { title: "Maximum Depth of Binary Tree", difficulty: "Beginner", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/maximum-depth-of-binary-tree/", studyUrl: "https://www.geeksforgeeks.org/find-the-maximum-depth-or-height-of-a-tree/" },
      { title: "Binary Tree Level Order Traversal (BFS)", difficulty: "Intermediate", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/binary-tree-level-order-traversal/", studyUrl: "https://www.geeksforgeeks.org/level-order-tree-traversal/" },
      { title: "Validate Binary Search Tree (BST)", difficulty: "Intermediate", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/validate-binary-search-tree/", studyUrl: "https://www.geeksforgeeks.org/a-program-to-check-if-a-binary-tree-is-bst-or-not/" },
      { title: "Lowest Common Ancestor of a Binary Tree", difficulty: "Advanced", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/", studyUrl: "https://www.geeksforgeeks.org/lowest-common-ancestor-binary-tree-set-1/" },
      { title: "Serialize and Deserialize Binary Tree", difficulty: "Advanced", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/serialize-and-deserialize-binary-tree/", studyUrl: "https://www.geeksforgeeks.org/serialize-deserialize-binary-tree/" },
    ],
  },
  {
    match: /^graphs$/i,
    items: [
      { title: "BFS Graph Traversal", difficulty: "Beginner", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/problems/bfs-traversal-of-graph/1", studyUrl: "https://www.geeksforgeeks.org/breadth-first-search-or-bfs-for-a-graph/" },
      { title: "DFS Graph Traversal", difficulty: "Beginner", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/problems/depth-first-traversal-for-a-graph/1", studyUrl: "https://www.geeksforgeeks.org/depth-first-search-or-dfs-for-a-graph/" },
      { title: "Number of Islands (Grid DFS / BFS)", difficulty: "Intermediate", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/number-of-islands/", studyUrl: "https://www.geeksforgeeks.org/find-the-number-of-islands-using-dfs/" },
      { title: "Course Schedule (Topological Sort / Cycle)", difficulty: "Intermediate", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/course-schedule/", studyUrl: "https://www.geeksforgeeks.org/detect-cycle-in-a-directed-graph/" },
      { title: "Dijkstra's Shortest Path Algorithm", difficulty: "Advanced", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/problems/implementing-dijkstra-set-1-adjacency-matrix/1", studyUrl: "https://www.geeksforgeeks.org/dijkstras-shortest-path-algorithm-greedy-algo-7/" },
      { title: "Word Ladder (Shortest Transformation)", difficulty: "Advanced", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/word-ladder/", studyUrl: "https://www.geeksforgeeks.org/word-ladder-length-of-shortest-chain-to-reach-a-target-word/" },
    ],
  },
  {
    match: /^html & semantic/i,
    items: [
      { title: "Semantic HTML5 Tags (header, main, article, nav)", difficulty: "Beginner", platform: "MDN", practiceUrl: "https://developer.mozilla.org/en-US/docs/Glossary/Semantics", studyUrl: "https://www.geeksforgeeks.org/html5-semantics/" },
      { title: "HTML Forms, Input Validation & Attributes", difficulty: "Beginner", platform: "MDN", practiceUrl: "https://developer.mozilla.org/en-US/docs/Learn/Forms", studyUrl: "https://www.geeksforgeeks.org/html-forms/" },
      { title: "ARIA Roles, Alt Text & Keyboard Accessibility", difficulty: "Intermediate", platform: "MDN", practiceUrl: "https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA", studyUrl: "https://www.geeksforgeeks.org/accessibility-in-html/" },
      { title: "SEO Meta Tags, OpenGraph & Script Defer/Async", difficulty: "Advanced", platform: "MDN", practiceUrl: "https://developer.mozilla.org/en-US/docs/Web/HTML/Element/script", studyUrl: "https://www.geeksforgeeks.org/difference-between-async-and-defer-attributes-in-html/" },
    ],
  },
  {
    match: /^css, flexbox & grid/i,
    items: [
      { title: "CSS Box Model, Margin Collapse & Box-Sizing", difficulty: "Beginner", platform: "MDN", practiceUrl: "https://developer.mozilla.org/en-US/docs/Learn/CSS/Building_blocks/The_box_model", studyUrl: "https://www.geeksforgeeks.org/css-box-model/" },
      { title: "CSS Selectors, Specificity & Cascade", difficulty: "Beginner", platform: "MDN", practiceUrl: "https://developer.mozilla.org/en-US/docs/Web/CSS/Specificity", studyUrl: "https://www.geeksforgeeks.org/specificity-in-css/" },
      { title: "Flexbox Alignment (justify-content, align-items)", difficulty: "Intermediate", platform: "MDN", practiceUrl: "https://flexboxfroggy.com/", studyUrl: "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_flexible_box_layout" },
      { title: "CSS Grid Template Areas & Responsive Breakpoints", difficulty: "Intermediate", platform: "MDN", practiceUrl: "https://cssgridgarden.com/", studyUrl: "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout" },
      { title: "CSS Stacking Context, z-index & Animations", difficulty: "Advanced", platform: "MDN", practiceUrl: "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_positioned_layout/Understanding_z-index/Stacking_context", studyUrl: "https://www.geeksforgeeks.org/css-z-index-property/" },
    ],
  },
  {
    match: /^react core/i,
    items: [
      { title: "JSX, Props & Conditional Rendering", difficulty: "Beginner", platform: "React Docs", practiceUrl: "https://react.dev/learn/passing-props-to-a-component", studyUrl: "https://www.geeksforgeeks.org/reactjs-props-set-1/" },
      { title: "Virtual DOM, Reconciliation & Keys in Lists", difficulty: "Beginner", platform: "React Docs", practiceUrl: "https://react.dev/learn/rendering-lists", studyUrl: "https://www.geeksforgeeks.org/reactjs-virtual-dom/" },
      { title: "useState Batching & State Immutability", difficulty: "Intermediate", platform: "React Docs", practiceUrl: "https://react.dev/learn/queueing-a-series-of-state-updates", studyUrl: "https://react.dev/reference/react/useState" },
      { title: "useEffect Dependencies & Cleanup Functions", difficulty: "Intermediate", platform: "React Docs", practiceUrl: "https://react.dev/learn/synchronizing-with-effects", studyUrl: "https://react.dev/reference/react/useEffect" },
      { title: "Custom Hooks & Context API Pitfalls", difficulty: "Advanced", platform: "React Docs", practiceUrl: "https://react.dev/learn/reusing-logic-with-custom-hooks", studyUrl: "https://react.dev/reference/react/useContext" },
    ],
  },
  {
    match: /^react performance/i,
    items: [
      { title: "React Router Nested Routes & Protected Routes", difficulty: "Beginner", platform: "React Router", practiceUrl: "https://reactrouter.com/start/declarative/routing", studyUrl: "https://www.geeksforgeeks.org/reactjs-router/" },
      { title: "Debounced Search & Controlled vs Uncontrolled Forms", difficulty: "Intermediate", platform: "React Docs", practiceUrl: "https://react.dev/reference/react-dom/components/input", studyUrl: "https://www.geeksforgeeks.org/controlled-vs-uncontrolled-components-in-reactjs/" },
      { title: "React.memo, useMemo & useCallback Optimization", difficulty: "Intermediate", platform: "React Docs", practiceUrl: "https://react.dev/reference/react/useMemo", studyUrl: "https://www.geeksforgeeks.org/reactjs-usememo-hook/" },
      { title: "Code Splitting with React.lazy & Suspense", difficulty: "Advanced", platform: "React Docs", practiceUrl: "https://react.dev/reference/react/lazy", studyUrl: "https://www.geeksforgeeks.org/code-splitting-in-react/" },
      { title: "Preventing Unnecessary Re-renders in Large Trees", difficulty: "Advanced", platform: "React Docs", practiceUrl: "https://react.dev/learn/render-and-commit", studyUrl: "https://www.geeksforgeeks.org/how-to-avoid-re-renders-in-react/" },
    ],
  },
  {
    match: /^node\.js & event loop/i,
    items: [
      { title: "CommonJS vs ES Modules (require vs import)", difficulty: "Beginner", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/difference-between-node-js-require-and-es6-import-and-export/", studyUrl: "https://nodejs.org/api/esm.html" },
      { title: "Node.js Event Loop Phases & process.nextTick", difficulty: "Intermediate", platform: "Node Docs", practiceUrl: "https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick", studyUrl: "https://www.geeksforgeeks.org/node-js-event-loop/" },
      { title: "Streams, Buffers & Large File Processing", difficulty: "Intermediate", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/node-js-streams/", studyUrl: "https://nodejs.org/api/stream.html" },
      { title: "Worker Threads & Clustering for CPU Workloads", difficulty: "Advanced", platform: "Node Docs", practiceUrl: "https://nodejs.org/api/worker_threads.html", studyUrl: "https://www.geeksforgeeks.org/node-js-worker-threads/" },
    ],
  },
  {
    match: /^express\.js & middleware/i,
    items: [
      { title: "Express Routing, Params, Query & Body Parsing", difficulty: "Beginner", platform: "Express", practiceUrl: "https://expressjs.com/en/guide/routing.html", studyUrl: "https://www.geeksforgeeks.org/express-js/" },
      { title: "Middleware Execution Order & next()", difficulty: "Intermediate", platform: "Express", practiceUrl: "https://expressjs.com/en/guide/using-middleware.html", studyUrl: "https://www.geeksforgeeks.org/middleware-in-express-js/" },
      { title: "Centralized 4-Arg Error Handling Middleware", difficulty: "Intermediate", platform: "Express", practiceUrl: "https://expressjs.com/en/guide/error-handling.html", studyUrl: "https://www.geeksforgeeks.org/error-handling-in-express/" },
      { title: "Helmet, CORS & Request Rate Limiting", difficulty: "Advanced", platform: "GFG", practiceUrl: "https://expressjs.com/en/advanced/best-practice-security.html", studyUrl: "https://www.geeksforgeeks.org/express-rate-limit/" },
    ],
  },
  {
    match: /^rest api design/i,
    items: [
      { title: "HTTP Methods (GET, POST, PUT, PATCH, DELETE)", difficulty: "Beginner", platform: "MDN", practiceUrl: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods", studyUrl: "https://www.geeksforgeeks.org/rest-api-introduction/" },
      { title: "HTTP Status Codes (200, 201, 400, 401, 403, 404, 503)", difficulty: "Beginner", platform: "MDN", practiceUrl: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Status", studyUrl: "https://www.geeksforgeeks.org/http-status-codes/" },
      { title: "Pagination, Filtering & Sorting API Design", difficulty: "Intermediate", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/rest-api-architectural-constraints/", studyUrl: "https://www.geeksforgeeks.org/pagination-in-rest-api/" },
      { title: "Idempotency Keys & API Versioning", difficulty: "Advanced", platform: "MDN", practiceUrl: "https://developer.mozilla.org/en-US/docs/Glossary/Idempotent", studyUrl: "https://www.geeksforgeeks.org/idempotency-in-rest-api/" },
    ],
  },
  {
    match: /^authentication & jwt/i,
    items: [
      { title: "Password Hashing with bcrypt & Salting", difficulty: "Beginner", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/hashing-passwords-in-node-js-using-bcrypt/", studyUrl: "https://www.geeksforgeeks.org/salting-and-hashing-passwords/" },
      { title: "JWT Structure (Header, Payload, Signature)", difficulty: "Intermediate", platform: "GFG", practiceUrl: "https://jwt.io/introduction", studyUrl: "https://www.geeksforgeeks.org/json-web-token-jwt/" },
      { title: "Role-Based Access Control (RBAC) & Ownership Checks", difficulty: "Intermediate", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/role-based-access-control-rbac/", studyUrl: "https://www.geeksforgeeks.org/authorization-in-node-js/" },
      { title: "Access vs Refresh Token Rotation & XSS/CSRF Defense", difficulty: "Advanced", platform: "MDN", practiceUrl: "https://developer.mozilla.org/en-US/docs/Web/Security/Types_of_attacks", studyUrl: "https://www.geeksforgeeks.org/jwt-authentication-with-refresh-tokens/" },
    ],
  },
  {
    match: /^dbms$/i,
    items: [
      { title: "Keys in DBMS (Primary, Foreign, Candidate, Super)", difficulty: "Beginner", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/types-of-keys-in-relational-model-candidate-super-primary-alternate-and-foreign/", studyUrl: "https://www.geeksforgeeks.org/dbms/" },
      { title: "ACID Properties in Transactions", difficulty: "Beginner", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/acid-properties-in-dbms/", studyUrl: "https://www.geeksforgeeks.org/dbms/" },
      { title: "Normalization (1NF, 2NF, 3NF, BCNF)", difficulty: "Intermediate", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/normal-forms-in-dbms/", studyUrl: "https://www.geeksforgeeks.org/introduction-of-database-normalization/" },
      { title: "B-Tree Indexing & Clustered vs Non-Clustered", difficulty: "Intermediate", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/indexing-in-databases-set-1/", studyUrl: "https://www.geeksforgeeks.org/difference-between-clustered-and-non-clustered-index/" },
      { title: "Transaction Isolation Levels & Concurrency Control", difficulty: "Advanced", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/transaction-isolation-levels-dbms/", studyUrl: "https://www.geeksforgeeks.org/concurrency-control-in-dbms/" },
      { title: "SQL vs NoSQL (MongoDB) & Sharding Trade-offs", difficulty: "Advanced", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/difference-between-sql-and-nosql/", studyUrl: "https://www.mongodb.com/docs/manual/core/data-modeling-introduction/" },
    ],
  },
  {
    match: /^sql$/i,
    items: [
      { title: "SELECT, WHERE, ORDER BY & DISTINCT", difficulty: "Beginner", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/recyclable-and-low-fat-products/", studyUrl: "https://www.geeksforgeeks.org/sql-select-query/" },
      { title: "SQL Joins (INNER, LEFT, RIGHT, SELF)", difficulty: "Beginner", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/combine-two-tables/", studyUrl: "https://www.geeksforgeeks.org/sql-join-set-1-inner-left-right-and-full-joins/" },
      { title: "GROUP BY, HAVING & Aggregate Functions", difficulty: "Intermediate", platform: "LeetCode", practiceUrl: "https://leetcode.com/studyplan/top-sql-50/", studyUrl: "https://www.geeksforgeeks.org/having-vs-where-clause-in-sql/" },
      { title: "Second Highest Salary (Subquery / LIMIT)", difficulty: "Intermediate", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/second-highest-salary/", studyUrl: "https://www.geeksforgeeks.org/sql-query-to-find-second-largest-salary/" },
      { title: "Window Functions (ROW_NUMBER, DENSE_RANK, LAG)", difficulty: "Advanced", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/rank-scores/", studyUrl: "https://www.geeksforgeeks.org/window-functions-in-sql/" },
      { title: "Department Top Three Salaries (CTE + DENSE_RANK)", difficulty: "Advanced", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/department-top-three-salaries/", studyUrl: "https://www.geeksforgeeks.org/cte-in-sql/" },
    ],
  },
  {
    match: /^operating systems$/i,
    items: [
      { title: "Process vs Thread & PCB", difficulty: "Beginner", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/difference-between-process-and-thread/", studyUrl: "https://www.geeksforgeeks.org/operating-systems/" },
      { title: "CPU Scheduling (FCFS, SJF, Round Robin)", difficulty: "Beginner", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/cpu-scheduling-in-operating-systems/", studyUrl: "https://www.geeksforgeeks.org/operating-systems/" },
      { title: "Deadlock: 4 Coffman Conditions & Banker's Algo", difficulty: "Intermediate", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/introduction-of-deadlock-in-operating-system/", studyUrl: "https://www.geeksforgeeks.org/deadlock-prevention/" },
      { title: "Semaphores, Mutex & Producer-Consumer", difficulty: "Intermediate", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/mutex-vs-semaphore/", studyUrl: "https://www.geeksforgeeks.org/semaphores-in-process-synchronization/" },
      { title: "Virtual Memory, Paging, TLB & Thrashing", difficulty: "Advanced", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/virtual-memory-in-operating-system/", studyUrl: "https://www.geeksforgeeks.org/paging-in-operating-system/" },
      { title: "Page Replacement Algorithms (LRU vs Optimal)", difficulty: "Advanced", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/page-replacement-algorithms-in-operating-systems/", studyUrl: "https://www.geeksforgeeks.org/operating-systems/" },
    ],
  },
  {
    match: /^computer networks$/i,
    items: [
      { title: "OSI 7 Layers vs TCP/IP 4 Layers Model", difficulty: "Beginner", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/layers-of-osi-model/", studyUrl: "https://www.geeksforgeeks.org/computer-network-tutorials/" },
      { title: "IPv4 vs IPv6, MAC Address & Subnetting", difficulty: "Beginner", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/differences-between-ipv4-and-ipv6/", studyUrl: "https://www.geeksforgeeks.org/introduction-of-classless-inter-domain-routing-cidr/" },
      { title: "TCP 3-Way Handshake vs UDP", difficulty: "Intermediate", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/tcp-3-way-handshake-process/", studyUrl: "https://www.geeksforgeeks.org/differences-between-tcp-and-udp/" },
      { title: "DNS Resolution: What Happens When You Type a URL?", difficulty: "Intermediate", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/what-happens-when-we-type-a-url/", studyUrl: "https://www.geeksforgeeks.org/domain-name-system-dns-in-application-layer/" },
      { title: "HTTP vs HTTPS, TLS Handshake & Certificates", difficulty: "Advanced", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/difference-between-http-and-https/", studyUrl: "https://www.geeksforgeeks.org/ssl-and-tls-handshake/" },
      { title: "REST vs WebSockets, CORS & Load Balancing", difficulty: "Advanced", platform: "MDN", practiceUrl: "https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS", studyUrl: "https://www.geeksforgeeks.org/what-is-web-socket-and-how-it-is-different-from-the-http/" },
    ],
  },
  {
    match: /mock interviews|assessments/i,
    items: [
      { title: "Complete Career DNA & Reality Check", difficulty: "Beginner", platform: "SmartHire AI", practiceUrl: "/career-dna", studyUrl: "/dashboard" },
      { title: "Run Technical / Complete Mock Interview", difficulty: "Intermediate", platform: "SmartHire AI", practiceUrl: "/interview", studyUrl: "/career-dna" },
      { title: "Take Role-Based Readiness Assessment", difficulty: "Intermediate", platform: "SmartHire AI", practiceUrl: "/assessments", studyUrl: "/dashboard" },
      { title: "Analyze GitHub Repository Quality", difficulty: "Advanced", platform: "SmartHire AI", practiceUrl: "/projects", studyUrl: "/analyze" },
    ],
  },
  {
    match: /javascript|closure|hoisting|async|event loop/i,
    items: [
      { title: "var vs let vs const, Scope & Hoisting", difficulty: "Beginner", platform: "MDN", practiceUrl: "https://www.geeksforgeeks.org/difference-between-var-let-and-const-keywords-in-javascript/", studyUrl: "https://developer.mozilla.org/en-US/docs/Glossary/Hoisting" },
      { title: "Closures, Lexical Environment & Counter", difficulty: "Beginner", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/counter/", studyUrl: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures" },
      { title: "Implement Debounce & Throttle", difficulty: "Intermediate", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/debounce/", studyUrl: "https://www.geeksforgeeks.org/debouncing-in-javascript/" },
      { title: "this Keyword, call, apply & bind", difficulty: "Intermediate", platform: "MDN", practiceUrl: "https://www.geeksforgeeks.org/explain-call-apply-and-bind-methods-in-javascript/", studyUrl: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this" },
      { title: "Event Loop, Microtask Queue & Promises", difficulty: "Advanced", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/promise-time-limit/", studyUrl: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Event_loop" },
      { title: "Array.prototype.map, filter & reduce Polyfills", difficulty: "Advanced", platform: "LeetCode", practiceUrl: "https://leetcode.com/problems/array-reduce-transformation/", studyUrl: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce" },
    ],
  },
  {
    match: /mongodb/i,
    items: [
      { title: "MongoDB CRUD, BSON & Mongoose Schemas", difficulty: "Beginner", platform: "MongoDB", practiceUrl: "https://www.mongodb.com/docs/manual/crud/", studyUrl: "https://www.geeksforgeeks.org/mongodb-an-introduction/" },
      { title: "Embed vs Reference Data Modeling", difficulty: "Intermediate", platform: "MongoDB", practiceUrl: "https://www.mongodb.com/docs/manual/core/data-modeling-introduction/", studyUrl: "https://www.geeksforgeeks.org/embedding-and-referencing-in-mongodb/" },
      { title: "Compound Indexes & ESR Rule", difficulty: "Intermediate", platform: "MongoDB", practiceUrl: "https://www.mongodb.com/docs/manual/indexes/", studyUrl: "https://www.geeksforgeeks.org/indexing-in-mongodb/" },
      { title: "Aggregation Pipeline ($match, $group, $lookup)", difficulty: "Advanced", platform: "MongoDB", practiceUrl: "https://www.mongodb.com/docs/manual/aggregation/", studyUrl: "https://www.geeksforgeeks.org/aggregation-in-mongodb/" },
    ],
  },
  {
    match: /python|django|fastapi|scikit|machine learning/i,
    items: [
      { title: "List vs Tuple vs Set vs Generator (yield)", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/generators-in-python/", studyUrl: "https://docs.python.org/3/tutorial/datastructures.html" },
      { title: "Decorators, Context Managers & GIL", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/what-is-the-python-global-interpreter-lock-gil/", studyUrl: "https://www.geeksforgeeks.org/decorators-in-python/" },
      { title: "asyncio vs Threading vs Multiprocessing", platform: "Python Docs", practiceUrl: "https://docs.python.org/3/library/asyncio.html", studyUrl: "https://www.geeksforgeeks.org/asyncio-in-python/" },
      { title: "FastAPI Pydantic Validation & Dependency Injection", platform: "FastAPI", practiceUrl: "https://fastapi.tiangolo.com/tutorial/dependencies/", studyUrl: "https://fastapi.tiangolo.com/tutorial/" },
    ],
  },
  {
    match: /java|spring/i,
    items: [
      { title: "Abstract Class vs Interface & OOP Pillars", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/difference-between-abstract-class-and-interface-in-java/", studyUrl: "https://www.geeksforgeeks.org/object-oriented-programming-oops-concept-in-java/" },
      { title: "HashMap Internals, hashCode() & equals()", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/internal-working-of-hashmap-java/", studyUrl: "https://www.geeksforgeeks.org/equals-hashcode-methods-java/" },
      { title: "Java Streams API & Multithreading", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/stream-in-java/", studyUrl: "https://www.geeksforgeeks.org/multithreading-in-java/" },
      { title: "Spring Boot Dependency Injection & JPA", platform: "GFG", practiceUrl: "https://spring.io/guides/gs/rest-service", studyUrl: "https://www.geeksforgeeks.org/spring-boot-dependency-injection/" },
    ],
  },
  {
    match: /cs fundamentals|operating system|computer network|interview|assessment/i,
    items: [
      { title: "CN: OSI vs TCP/IP Model & 3-Way Handshake", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/tcp-3-way-handshake-process/", studyUrl: "https://www.geeksforgeeks.org/layers-of-osi-model/" },
      { title: "CN: HTTP vs HTTPS, TLS Handshake & DNS", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/computer-network-tutorials/", studyUrl: "https://www.geeksforgeeks.org/difference-between-http-and-https/" },
      { title: "OS: Process vs Thread & Context Switching", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/difference-between-process-and-thread/", studyUrl: "https://www.geeksforgeeks.org/operating-systems/" },
      { title: "OS: Deadlock Conditions & Prevention", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/introduction-of-deadlock-in-operating-system/", studyUrl: "https://www.geeksforgeeks.org/deadlock-prevention/" },
      { title: "OS: Virtual Memory, Paging & Thrashing", platform: "GFG", practiceUrl: "https://www.geeksforgeeks.org/virtual-memory-in-operating-system/", studyUrl: "https://www.geeksforgeeks.org/paging-in-operating-system/" },
      { title: "Run SmartHire AI Mock Interview & Readiness Test", platform: "SmartHire AI", practiceUrl: "/interview", studyUrl: "/assessments" },
    ],
  },
  {
    match: /capstone|portfolio|project/i,
    items: [
      { title: "Design Clean Database Schema & REST API", platform: "SmartHire AI", practiceUrl: "/projects", studyUrl: "https://www.geeksforgeeks.org/rest-api-introduction/" },
      { title: "Add Error Handling, Validation & README Docs", platform: "SmartHire AI", practiceUrl: "/projects", studyUrl: "https://www.makeareadme.com/" },
      { title: "Practice Project Architecture Round in AI Interview", platform: "SmartHire AI", practiceUrl: "/interview", studyUrl: "/career-dna" },
    ],
  },
];

function getTopicItemsForModule(mData) {
  const haystack = `${mData.title || ""} ${mData.skillTag || ""}`;
  for (const group of TOPIC_QUESTIONS_BANK) {
    if (group.match.test(haystack)) {
      return group.items;
    }
  }
  const q = encodeURIComponent(`${mData.skillTag || mData.title} interview questions`);
  return (mData.practicalTasks?.length ? mData.practicalTasks : [`Master ${mData.title}`]).map(
    (taskTitle) => ({
      title: taskTitle,
      platform: "GFG",
      practiceUrl: `https://www.geeksforgeeks.org/search/?q=${q}`,
      studyUrl: `https://www.google.com/search?q=${q}`,
    })
  );
}

  // Ensure at least one non-completed module is marked in_progress
  const hasInProgress = preparedPhases.some((p) =>
    p.modules.some((m) => m.status === "in_progress")
  );
  if (!hasInProgress) {
    for (const p of preparedPhases) {
      const firstAvail = p.modules.find((m) => m.status !== "completed");
      if (firstAvail) {
        firstAvail.status = "in_progress";
        if (p.status === "available") p.status = "in_progress";
        break;
      }
    }
  }

  const totalModules = preparedPhases.reduce((s, p) => s + p.totalTasks, 0);
  const completedModules = preparedPhases.reduce((s, p) => s + p.completedTasks, 0);
  const overallProgress = totalModules > 0 ? Math.round((completedModules / totalModules) * 100) : 0;
  const estimatedWorkloadHours = Math.round(totalMinutesAll / 60);
  const estimatedDays = Math.max(1, Math.ceil(estimatedWorkloadHours / dailyHours));

  // Build legacy weeks summary for backward compatibility
  const legacyWeeks = preparedPhases.slice(0, 4).map((p, idx) => ({
    week: `Phase ${idx + 1}`,
    title: p.title,
    tasks: p.modules.flatMap((m) => m.practicalTasks.slice(0, 2)),
    assignment: p.modules[0]?.completionCriteria[0] || `Complete ${p.title}`,
    estimatedHours: p.estimatedHours,
  }));

  const roadmap = await CareerRoadmap.create({
    userId,
    targetRole,
    experienceLevel: profile?.careerStatus || profile?.experienceLevel || "Entry Level",
    roadmapVersion: nextVersion,
    status: "active",
    overallProgress,
    estimatedWorkloadHours,
    estimatedDays,
    phasesCount: preparedPhases.length,
    missingSkills: latestAssessment?.weakTopics || [],
    generationMetadata: {
      basedOnAssessmentId: latestAssessment?._id || null,
      dailyHours,
      targetMonths,
      adaptedFromSkills,
      skippedMasteredTopics,
    },
    weeks: legacyWeeks,
  });

  // Persist RoadmapPhase, LearningModule, and initial LearningTask docs
  const todayStr = new Date().toISOString().slice(0, 10);
  const tasksToInsert = [];
  let taskDayOffset = 0;

  for (const pData of preparedPhases) {
    const phaseDoc = await RoadmapPhase.create({
      userId,
      roadmapId: roadmap._id,
      title: pData.title,
      description: pData.description,
      sequence: pData.sequence,
      estimatedHours: pData.estimatedHours,
      estimatedDuration: pData.estimatedDuration,
      totalTasks: pData.totalTasks,
      completedTasks: pData.completedTasks,
      progress: pData.progress,
      status: pData.status,
    });

    for (const mData of pData.modules) {
      const modDoc = await LearningModule.create({
        userId,
        roadmapId: roadmap._id,
        phaseId: phaseDoc._id,
        title: mData.title,
        skillTag: mData.skillTag,
        description: `${mData.whyItMatters}`,
        whyItMatters: mData.whyItMatters,
        sequence: mData.sequence,
        difficulty: mData.difficulty,
        estimatedMinutes: mData.estimatedMinutes,
        status: mData.status,
        prerequisites: mData.prerequisites || [],
        concepts: mData.concepts || [],
        practicalTasks: mData.practicalTasks || [],
        commonMistakes: mData.commonMistakes || [],
        interviewQuestions: mData.interviewQuestions || [],
        completionCriteria: mData.completionCriteria || [],
        isProjectModule: Boolean(mData.isProjectModule),
        projectSpec: mData.projectSpec || undefined,
        completedAt: mData.status === "completed" ? new Date() : null,
      });

      // Seed Skill record if not already present
      if (mData.skillTag) {
        const selfLvl = selfSkillMap.get(mData.skillTag.toLowerCase()) || "Not Started";
        await Skill.findOneAndUpdate(
          { userId, skillName: mData.skillTag },
          {
            $setOnInsert: {
              userId,
              skillName: mData.skillTag,
              category: "Core",
              selfAssessedLevel: selfLvl,
              currentLevel: mData.status === "completed" ? "Intermediate" : selfLvl === "Not Started" ? "Not Started" : "Beginner",
              targetLevel: "Advanced",
            },
          },
          { upsert: true, new: true }
        );
      }

      // Create topic-wise LearningTasks with LeetCode / GFG / MDN / CS links for every module
      const topicItems = getTopicItemsForModule(mData);
      for (const item of topicItems) {
        const scheduledDate = new Date(Date.now() + taskDayOffset * 86400000)
          .toISOString()
          .slice(0, 10);
        const isDoneMod = mData.status === "completed";
        tasksToInsert.push({
          userId,
          roadmapId: roadmap._id,
          phaseId: phaseDoc._id,
          moduleId: modDoc._id,
          week: `Phase ${pData.sequence}`,
          title: item.title,
          description: mData.whyItMatters,
          taskType: mData.isProjectModule
            ? "project"
            : mData.status === "needs_revision"
            ? "revision"
            : "coding",
          scheduledDate: tasksToInsert.length < 4 ? todayStr : scheduledDate,
          estimatedMinutes: Math.min(45, Math.round(mData.estimatedMinutes / topicItems.length)),
          priority: mData.status === "in_progress" || mData.status === "needs_revision" ? "high" : "medium",
          status: isDoneMod ? "completed" : "pending",
          completed: isDoneMod,
          completedAt: isDoneMod ? new Date() : null,
          practiceUrl: item.practiceUrl || "",
          studyUrl: item.studyUrl || "",
          platform: item.platform || "",
          difficulty: item.difficulty || mData.difficulty || "Intermediate",
          source: "roadmap",
        });
        if (tasksToInsert.length >= 4) taskDayOffset += 1;
      }
    }
  }

  if (tasksToInsert.length > 0) {
    await LearningTask.insertMany(tasksToInsert);
  }

  await LearningProgress.create({
    userId,
    roadmapId: roadmap._id,
    completedTasks: [],
    progressPct: overallProgress,
    streakDays: 0,
    lastActivityDate: "",
  });

  return roadmap;
}
