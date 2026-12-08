// Distinct, structured curricula for all 16 SmartHire AI Career Tracks.
// Reuses shared verified module builders where appropriate while ensuring each role has its own authentic path.

const mod = (title, skillTag, difficulty, estimatedMinutes, whyItMatters, concepts, prerequisites = []) => ({
  title,
  skillTag,
  difficulty,
  estimatedMinutes,
  whyItMatters,
  concepts,
  prerequisites,
  practicalTasks: [`Master ${title}`],
  commonMistakes: [`Skipping fundamentals before ${title}`],
  interviewQuestions: [`Explain core trade-offs in ${title}`],
  completionCriteria: [`Complete ${title} concepts & problems`],
});

const DSA_PHASE = {
  title: "Data Structures & Algorithms",
  description: "Master each DSA topic step-by-step with Beginner, Intermediate & Advanced problems.",
  modules: [
    mod("Arrays", "DSA", "Beginner", 120, "Most frequently asked topic in coding rounds.", ["Prefix Sum", "Kadane", "In-place"]),
    mod("Strings", "DSA", "Beginner", 100, "String manipulation appears in almost every OA.", ["Palindromes", "Frequency Map"], ["Arrays"]),
    mod("Hashing & Maps", "DSA", "Beginner", 100, "Turn O(n^2) brute force into O(n) lookups.", ["HashMap", "HashSet", "Prefix + Map"], ["Arrays"]),
    mod("Sorting Algorithms", "DSA", "Beginner", 90, "Prerequisite for intervals, greedy & binary search.", ["Merge Sort", "Quick Sort", "Dutch Flag"]),
    mod("Binary Search", "DSA", "Intermediate", 100, "O(log n) search on sorted and monotonic spaces.", ["Lower/Upper Bound", "Rotated Array"], ["Sorting Algorithms"]),
    mod("Two Pointers", "DSA", "Intermediate", 90, "Reduce pair/triplet searches to O(n) O(1) space.", ["3Sum", "Container With Most Water"], ["Arrays"]),
    mod("Sliding Window", "DSA", "Intermediate", 90, "Optimize contiguous subarray & substring problems.", ["Fixed Window", "Variable Window"], ["Two Pointers"]),
    mod("Linked List", "DSA", "Intermediate", 100, "Tests pointer manipulation and cycle detection.", ["In-place Reversal", "Floyd's Cycle"]),
    mod("Stack & Queue", "DSA", "Intermediate", 100, "Monotonic stacks and LRU cache.", ["Valid Parentheses", "Monotonic Stack", "LRU Cache"], ["Linked List"]),
    mod("Trees", "DSA", "Intermediate", 120, "Recursive DFS, BFS, and BST properties.", ["Traversals", "Level Order", "BST"], ["Stack & Queue"]),
    mod("Graphs", "DSA", "Advanced", 140, "BFS, DFS, topological sort, and shortest path.", ["Grid DFS/BFS", "Cycle Detection", "Dijkstra"], ["Trees"]),
  ],
};

const CORE_CS_PHASE = {
  title: "Core CS & Interview Readiness",
  description: "Separate deep-dive modules for OS, DBMS, SQL, Computer Networks, and Mock Interviews.",
  modules: [
    mod("Operating Systems", "Operating Systems", "Intermediate", 90, "Processes, threads, deadlocks & virtual memory.", ["Process vs Thread", "Deadlocks", "Paging"]),
    mod("DBMS", "DBMS", "Intermediate", 75, "ACID, normalization, and B-Tree indexing.", ["ACID", "Normalization", "Indexing"]),
    mod("SQL", "SQL", "Intermediate", 75, "Joins, aggregations, and window functions.", ["INNER/LEFT JOIN", "GROUP BY", "Window Functions"], ["DBMS"]),
    mod("Computer Networks", "Computer Networks", "Intermediate", 90, "OSI, TCP/IP, HTTP/HTTPS, and DNS.", ["3-Way Handshake", "TLS", "DNS"]),
    mod("Mock Interviews & Assessments", "Git", "Advanced", 90, "Practice under realistic interview conditions.", ["Mock Interview", "Readiness Test"]),
  ],
};

const FRONTEND_MODULES = [
  mod("HTML & Semantic Web", "HTML", "Beginner", 60, "Semantic HTML5, forms & ARIA accessibility.", ["Semantic Tags", "Forms", "ARIA"]),
  mod("CSS, Flexbox & Grid", "CSS", "Beginner", 90, "Responsive layouts with Flexbox & CSS Grid.", ["Box Model", "Flexbox", "Grid"], ["HTML & Semantic Web"]),
  mod("JavaScript Core, Scope & Closures", "JavaScript", "Beginner", 90, "Execution context, hoisting, closures & `this`.", ["Closures", "Hoisting", "this"]),
  mod("Asynchronous JS: Promises, Async/Await & Event Loop", "JavaScript", "Intermediate", 120, "Non-blocking UI & API calls.", ["Event Loop", "Promises", "async/await"], ["JavaScript Core, Scope & Closures"]),
  mod("React Core, State & Hooks", "React", "Intermediate", 120, "Virtual DOM, useState, useEffect & Context.", ["Virtual DOM", "Hooks", "Keys"], ["Asynchronous JS: Promises, Async/Await & Event Loop"]),
  mod("React Performance & Routing", "React", "Advanced", 120, "Memoization, code splitting & React Router.", ["React.memo", "useMemo", "Lazy Loading"], ["React Core, State & Hooks"]),
];

const BACKEND_NODE_MODULES = [
  mod("Node.js & Event Loop", "Node.js", "Intermediate", 90, "libuv, streams & non-blocking I/O.", ["Event Loop", "Streams", "Worker Threads"]),
  mod("Express.js & Middleware", "Express", "Intermediate", 90, "Middleware pipeline & central error handling.", ["Router", "next(err)", "Helmet/CORS"], ["Node.js & Event Loop"]),
  mod("REST API Design & Security", "REST APIs", "Intermediate", 90, "Status codes, pagination & rate limiting.", ["HTTP Methods", "Pagination", "Idempotency"], ["Express.js & Middleware"]),
  mod("Authentication & JWT", "REST APIs", "Advanced", 90, "bcrypt hashing, JWT & RBAC.", ["bcrypt", "JWT", "RBAC"], ["REST API Design & Security"]),
];

export function getDistinctBlueprintForRole(targetRole, fallbackMernBlueprint) {
  const r = (targetRole || "").toLowerCase();

  if (r.includes("mern")) return fallbackMernBlueprint;

  if (r.includes("software development engineer") || r === "sde" || r.includes("software engineer")) {
    return [
      {
        title: "Programming & OOP Foundations",
        description: "Build strong language fluency, OOP principles, and clean code habits.",
        modules: [
          mod("Java / OOP & Exception Handling", "Java", "Beginner", 120, "Core OOP, SOLID, and clean error handling.", ["OOP Pillars", "SOLID", "Exceptions"]),
          mod("Java Collections, Generics & Multithreading", "Java", "Intermediate", 120, "HashMap internals, Streams & concurrency.", ["Collections", "HashMap", "Threads"], ["Java / OOP & Exception Handling"]),
        ],
      },
      DSA_PHASE,
      CORE_CS_PHASE,
      {
        title: "System Design (HLD & LLD)",
        description: "Design scalable distributed systems and clean object-oriented architectures.",
        modules: [
          mod("Low-Level Design & Design Patterns", "OOP", "Intermediate", 120, "SOLID, Singleton, Factory, Strategy & UML.", ["SOLID", "Factory", "Strategy"]),
          mod("High-Level Design & Scalability", "REST APIs", "Advanced", 150, "Load balancing, caching, sharding & CAP theorem.", ["Caching", "Sharding", "CAP Theorem"], ["Low-Level Design & Design Patterns"]),
        ],
      },
    ];
  }

  if (r.includes("frontend")) {
    return [
      { title: "Frontend Core & Modern JavaScript", description: "HTML, CSS, and deep JavaScript mastery.", modules: FRONTEND_MODULES.slice(0, 4) },
      { title: "React & TypeScript Engineering", description: "Build fast, type-safe, accessible UIs.", modules: FRONTEND_MODULES.slice(4) },
      { title: "Essential DSA for Frontend", description: "Arrays, Strings, Hashing, Two Pointers & Trees (DOM).", modules: DSA_PHASE.modules.slice(0, 5) },
      { title: "Web Security, Testing & Interviews", description: "CORS, XSS/CSRF, performance & mock interviews.", modules: [CORE_CS_PHASE.modules[3], CORE_CS_PHASE.modules[4]] },
    ];
  }

  if (r.includes("backend")) {
    return [
      { title: "Backend Runtime & API Engineering", description: "Node.js, Express, REST APIs & JWT security.", modules: BACKEND_NODE_MODULES },
      { title: "Databases & Query Optimization", description: "Relational SQL, DBMS internals & MongoDB indexing.", modules: [CORE_CS_PHASE.modules[1], CORE_CS_PHASE.modules[2], mod("MongoDB Schema Design, CRUD & Indexing", "MongoDB", "Intermediate", 120, "Document modeling & aggregation.", ["Indexes", "Aggregation"])] },
      { title: "Core DSA for Backend", description: "Hashing, Trees, Graphs & LRU Cache.", modules: [DSA_PHASE.modules[0], DSA_PHASE.modules[2], DSA_PHASE.modules[8], DSA_PHASE.modules[10]] },
      CORE_CS_PHASE,
    ];
  }

  if (r.includes("java")) {
    return [
      {
        title: "Core Java & Spring Boot",
        description: "Java OOP, Collections, Streams, and Spring Boot REST APIs.",
        modules: [
          mod("Java OOP, Exceptions & Generics", "Java", "Beginner", 120, "Core Java foundations.", ["OOP", "Generics", "Exceptions"]),
          mod("Java Collections, HashMap & Multithreading", "Java", "Intermediate", 150, "JVM memory, HashMap & concurrency.", ["HashMap", "Streams", "Threads"], ["Java OOP, Exceptions & Generics"]),
          mod("Spring Boot REST, JPA & Security", "Java", "Advanced", 180, "Enterprise Java backend development.", ["Dependency Injection", "Spring Data JPA", "JWT"], ["Java Collections, HashMap & Multithreading"]),
        ],
      },
      DSA_PHASE,
      CORE_CS_PHASE,
    ];
  }

  if (r.includes("data analyst")) {
    return [
      {
        title: "SQL & Relational Analytics",
        description: "Master analytical SQL queries, joins, CTEs, and window functions.",
        modules: [
          CORE_CS_PHASE.modules[1],
          CORE_CS_PHASE.modules[2],
        ],
      },
      {
        title: "Python, Pandas & Statistical Analysis",
        description: "Clean, aggregate, and visualize datasets for business decisions.",
        modules: [
          mod("Python Data Structures & Pandas", "Python", "Beginner", 120, "DataFrames, grouping & missing value handling.", ["Pandas", "NumPy", "Data Cleaning"]),
          mod("Exploratory Data Analysis & Visualization", "Python", "Intermediate", 120, "Distributions, hypothesis testing & dashboards.", ["EDA", "Matplotlib", "A/B Testing"], ["Python Data Structures & Pandas"]),
        ],
      },
      { title: "Interview Readiness", description: "SQL + case study interview prep.", modules: [CORE_CS_PHASE.modules[4]] },
    ];
  }

  if (r.includes("data scientist") || r.includes("machine learning")) {
    return [
      {
        title: "Python, Math & Data Foundations",
        description: "Python, NumPy, Pandas, probability, and SQL.",
        modules: [
          mod("Pythonic Patterns, NumPy & Pandas", "Python", "Beginner", 120, "Vectorized data processing.", ["NumPy", "Pandas", "Generators"]),
          CORE_CS_PHASE.modules[2],
        ],
      },
      {
        title: "Machine Learning & Deep Learning",
        description: "Supervised/unsupervised models, validation, and neural networks.",
        modules: [
          mod("Scikit-learn Pipelines, Feature Engineering & Eval", "Python", "Intermediate", 150, "Leakage-free CV, F1/ROC-AUC & tuning.", ["Cross-Validation", "Random Forest", "XGBoost"], ["Pythonic Patterns, NumPy & Pandas"]),
          mod("Deep Learning & MLOps (FastAPI + Docker)", "Python", "Advanced", 180, "PyTorch fundamentals & serving models via REST.", ["PyTorch", "FastAPI", "Docker"], ["Scikit-learn Pipelines, Feature Engineering & Eval"]),
        ],
      },
      { title: "DSA Core & Interviews", description: "Arrays, Hashing, Trees & Mock Interviews.", modules: [DSA_PHASE.modules[0], DSA_PHASE.modules[2], DSA_PHASE.modules[9], CORE_CS_PHASE.modules[4]] },
    ];
  }

  if (r.includes("ai engineer")) {
    return [
      {
        title: "Python, FastAPI & Vector Embeddings",
        description: "Build production AI backends with embeddings and semantic search.",
        modules: [
          mod("Python Async, FastAPI & Pydantic", "Python", "Beginner", 120, "Typed high-throughput AI APIs.", ["Asyncio", "FastAPI", "Pydantic"]),
          mod("NLP Embeddings, Cosine Similarity & RAG", "Python", "Intermediate", 150, "Chunking, vector stores & grounded retrieval.", ["Sentence Transformers", "RAG", "Vector DB"], ["Python Async, FastAPI & Pydantic"]),
        ],
      },
      {
        title: "AI Evaluation, Guardrails & Deployment",
        description: "Evaluate model outputs, prevent hallucinations, and containerize.",
        modules: [
          mod("Model Evaluation, Latency & Docker Serving", "Docker", "Advanced", 150, "Automated evals, caching & container deployment.", ["Eval Rubrics", "Docker", "Observability"], ["NLP Embeddings, Cosine Similarity & RAG"]),
          CORE_CS_PHASE.modules[4],
        ],
      },
    ];
  }

  if (r.includes("devops") || r.includes("cloud")) {
    return [
      {
        title: "Linux, Networking & Scripting",
        description: "OS internals, bash automation, DNS, HTTP/TLS, and cloud VPCs.",
        modules: [
          CORE_CS_PHASE.modules[0],
          CORE_CS_PHASE.modules[3],
          mod("Linux Shell, Permissions & Process Debugging", "Git", "Beginner", 120, "Every cloud server runs Linux.", ["Bash", "systemd", "SSH"]),
        ],
      },
      {
        title: "Containers, Kubernetes & CI/CD",
        description: "Docker, Kubernetes orchestration, IaC, and automated pipelines.",
        modules: [
          mod("Docker Multi-Stage Builds & Compose", "Docker", "Intermediate", 120, "Portable reproducible environments.", ["Dockerfiles", "Compose", "Networking"], ["Linux Shell, Permissions & Process Debugging"]),
          mod("Kubernetes, CI/CD & Cloud Infrastructure", "Docker", "Advanced", 150, "Rolling deploys, GitHub Actions & IAM/VPC.", ["Pods/Services", "GitHub Actions", "Terraform"], ["Docker Multi-Stage Builds & Compose"]),
          CORE_CS_PHASE.modules[4],
        ],
      },
    ];
  }

  if (r.includes("cybersecurity")) {
    return [
      {
        title: "Networking, Linux & Cryptography",
        description: "TCP/IP, TLS, Linux permissions, and hashing/encryption.",
        modules: [
          CORE_CS_PHASE.modules[3],
          CORE_CS_PHASE.modules[0],
          mod("Cryptography, Hashing & TLS Internals", "Computer Networks", "Intermediate", 120, "Protect data in transit and at rest.", ["RSA/AES", "bcrypt", "TLS"]),
        ],
      },
      {
        title: "Application & API Security",
        description: "OWASP Top 10, Auth hardening, and vulnerability testing.",
        modules: [
          mod("OWASP Top 10, XSS, CSRF & SQL Injection", "REST APIs", "Intermediate", 150, "Identify and remediate common web flaws.", ["XSS/CSRF", "SQLi", "SSRF"], ["Cryptography, Hashing & TLS Internals"]),
          mod("Authentication Hardening & Security Audits", "REST APIs", "Advanced", 120, "JWT security, rate limiting & logs.", ["RBAC", "Rate Limiting", "Audit Logs"], ["OWASP Top 10, XSS, CSRF & SQL Injection"]),
          CORE_CS_PHASE.modules[4],
        ],
      },
    ];
  }

  if (r.includes("mobile")) {
    return [
      {
        title: "Mobile UI & JavaScript/TypeScript Core",
        description: "Responsive mobile layouts, async JS, and component state.",
        modules: [FRONTEND_MODULES[2], FRONTEND_MODULES[3], FRONTEND_MODULES[4]],
      },
      {
        title: "React Native / Flutter Architecture",
        description: "Navigation, offline storage, native APIs & release builds.",
        modules: [
          mod("Mobile Navigation, Offline Storage & Push Notifications", "React", "Intermediate", 150, "Smooth 60fps mobile UX.", ["Stack/Tab Nav", "AsyncStorage", "REST Sync"]),
          mod("Mobile Performance & Play Store Deployment", "React", "Advanced", 120, "Memory profiling & signed builds.", ["Profiling", "OTA Updates"], ["Mobile Navigation, Offline Storage & Push Notifications"]),
          CORE_CS_PHASE.modules[4],
        ],
      },
    ];
  }

  if (r.includes("qa") || r.includes("automation")) {
    return [
      {
        title: "QA Foundations & Programming",
        description: "STLC, test case design, Java/JS basics & SQL.",
        modules: [
          mod("STLC, Test Design & Bug Reporting", "Git", "Beginner", 90, "Boundary value, equivalence partitioning & regression.", ["Test Plans", "Bug Lifecycle"]),
          FRONTEND_MODULES[2],
          CORE_CS_PHASE.modules[2],
        ],
      },
      {
        title: "UI, API & CI Test Automation",
        description: "Playwright/Selenium, API contract testing & GitHub Actions.",
        modules: [
          mod("Playwright / Selenium E2E Automation", "JavaScript", "Intermediate", 150, "Page Object Model & reliable locators.", ["POM", "Assertions", "Waits"]),
          mod("REST API Testing & CI/CD Integration", "REST APIs", "Advanced", 120, "Automated regression suites on every PR.", ["Postman/Supertest", "CI Pipelines"], ["Playwright / Selenium E2E Automation"]),
          CORE_CS_PHASE.modules[4],
        ],
      },
    ];
  }

  if (r.includes("python")) {
    return [
      {
        title: "Python Core & Async Backends",
        description: "Pythonic patterns, FastAPI, SQL & containerization.",
        modules: [
          mod("Pythonic Patterns, Generators & OOP", "Python", "Beginner", 120, "Clean Python & memory efficiency.", ["Comprehensions", "Generators", "Decorators"]),
          mod("FastAPI, Pydantic & Async Workers", "Python", "Intermediate", 150, "High-performance typed Python APIs.", ["FastAPI", "Pydantic", "Asyncio"], ["Pythonic Patterns, Generators & OOP"]),
        ],
      },
      DSA_PHASE,
      CORE_CS_PHASE,
    ];
  }

  // Default Full Stack Developer
  return fallbackMernBlueprint;
}
