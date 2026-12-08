import TopicContent from "../models/TopicContent.js";
import ProblemItem from "../models/ProblemItem.js";
import UserTopicNote from "../models/UserTopicNote.js";
import LearningModule from "../models/LearningModule.js";
import LearningTask from "../models/LearningTask.js";
import UserActivity from "../models/UserActivity.js";
import { computeAndSaveTopicMastery } from "./masteryService.js";

const SEED_TOPICS = [
  {
    slug: "arrays",
    title: "Arrays",
    subject: "Data Structures & Algorithms",
    skillTag: "DSA",
    difficulty: "Beginner",
    estimatedMinutes: 120,
    prerequisites: ["Variables & Loops"],
    learningObjectives: [
      "Understand contiguous memory layout and O(1) index access",
      "Apply Kadane's Algorithm, prefix sums, and in-place pointer swaps",
      "Analyze time & space trade-offs from Brute Force to Optimal",
    ],
    conceptExplanation: {
      summary: "Arrays store elements in contiguous memory, enabling O(1) random access by index and cache-friendly iteration.",
      beginnerIntro: "Think of an array like a row of numbered lockers. Once you know the locker number (index), you can open it directly without checking the ones before it.",
      realWorldApps: ["Image pixel buffers", "Time-series sensor logs", "Database column pages", "Lookup tables"],
      terminology: [
        { term: "Contiguous Memory", definition: "Elements stored next to each other in RAM without gaps." },
        { term: "In-Place Algorithm", definition: "Transforms input using O(1) auxiliary space." },
        { term: "Prefix Sum", definition: "Precomputed cumulative sums enabling O(1) range sum queries." },
      ],
      commonMisconceptions: [
        "Inserting or deleting in the middle of an array is O(1) — it actually takes O(n) shifting.",
        "Java arrays can grow dynamically — standard `int[]` has fixed length; `ArrayList` resizes.",
      ],
    },
    implementations: [
      {
        language: "Java",
        approachName: "Brute Force (Nested Loops)",
        code: `public int maxSubArrayBrute(int[] nums) {\n    int maxSum = Integer.MIN_VALUE;\n    for (int i = 0; i < nums.length; i++) {\n        int sum = 0;\n        for (int j = i; j < nums.length; j++) {\n            sum += nums[j];\n            maxSum = Math.max(maxSum, sum);\n        }\n    }\n    return maxSum;\n}`,
        explanation: "Checks every possible subarray [i..j] and tracks the maximum sum.",
        dryRun: "For [-2, 1, -3, 4]: i=0 checks [-2], [-2,1], ...; i=3 finds [4] -> max=4.",
        timeComplexity: "O(n^2)",
        spaceComplexity: "O(1)",
      },
      {
        language: "Java",
        approachName: "Optimal (Kadane's Algorithm)",
        code: `public int maxSubArray(int[] nums) {\n    int current = nums[0];\n    int best = nums[0];\n    for (int i = 1; i < nums.length; i++) {\n        current = Math.max(nums[i], current + nums[i]);\n        best = Math.max(best, current);\n    }\n    return best;\n}`,
        explanation: "At each index, decide whether to extend the previous subarray or start fresh at nums[i].",
        dryRun: "nums=[-2,1,-3,4,-1,2,1]: current=-2 -> 1 -> -2 -> 4 -> 3 -> 5 -> 6. best=6.",
        timeComplexity: "O(n)",
        spaceComplexity: "O(1)",
      },
    ],
    assessmentQuestions: [
      {
        question: "What is the time complexity of accessing `arr[k]` in a Java array?",
        options: ["O(1)", "O(log n)", "O(n)", "O(k)"],
        correctIndex: 0,
        explanation: "Contiguous memory allows direct address calculation: base + k * elementSize.",
      },
      {
        question: "Why does Kadane's Algorithm reset `current` to `nums[i]` when `current + nums[i] < nums[i]`?",
        options: [
          "A negative running sum can only decrease future subarray sums",
          "It sorts the array implicitly",
          "It avoids integer overflow",
          "It reduces space from O(n) to O(log n)",
        ],
        correctIndex: 0,
        explanation: "Carrying a negative prefix sum strictly worsens any subarray starting later.",
      },
    ],
  },
  {
    slug: "hashing-and-maps",
    title: "Hashing & Maps",
    subject: "Data Structures & Algorithms",
    skillTag: "DSA",
    difficulty: "Beginner",
    estimatedMinutes: 100,
    prerequisites: ["Arrays"],
    learningObjectives: [
      "Replace O(n^2) nested searches with O(1) average HashMap lookups",
      "Use frequency maps and prefix-sum + map patterns",
    ],
    conceptExplanation: {
      summary: "Hash tables map keys to array buckets using a hash function for average O(1) insert, delete, and lookup.",
      beginnerIntro: "A HashMap is like a dictionary index: instead of reading every page to find a word, you jump straight to its bucket.",
      realWorldApps: ["In-memory caches (Redis)", "Database hash indexes", "Deduplication & rate limiters"],
      terminology: [
        { term: "Hash Collision", definition: "When two distinct keys map to the same bucket index." },
        { term: "Load Factor", definition: "Ratio of stored entries to bucket capacity; triggers rehashing." },
      ],
      commonMisconceptions: [
        "HashMap lookup is always O(1) — worst-case with heavy collisions can degrade unless balanced trees are used (Java 8+).",
      ],
    },
    implementations: [
      {
        language: "Java",
        approachName: "Optimal (HashMap Two Sum)",
        code: `import java.util.*;\n\npublic int[] twoSum(int[] nums, int target) {\n    Map<Integer, Integer> seen = new HashMap<>();\n    for (int i = 0; i < nums.length; i++) {\n        int need = target - nums[i];\n        if (seen.containsKey(need)) {\n            return new int[]{ seen.get(need), i };\n        }\n        seen.put(nums[i], i);\n    }\n    return new int[]{};\n}`,
        explanation: "Store each number's index in a HashMap and check if its complement (`target - nums[i]`) was already seen.",
        dryRun: "nums=[2,7,11,15], target=9: i=0 puts (2->0); i=1 needs 9-7=2, found at 0 -> returns [0,1].",
        timeComplexity: "O(n)",
        spaceComplexity: "O(n)",
      },
    ],
    assessmentQuestions: [
      {
        question: "Why must `hashCode()` and `equals()` stay consistent for custom keys in Java's `HashMap`?",
        options: [
          "Equal objects must land in the same bucket so `equals()` can find them",
          "It makes keys sorted automatically",
          "It prevents NullPointerException",
          "It avoids garbage collection",
        ],
        correctIndex: 0,
        explanation: "HashMap uses hashCode() to pick the bucket and equals() to match keys inside that bucket.",
      },
    ],
  },
  {
    slug: "binary-search",
    title: "Binary Search",
    subject: "Data Structures & Algorithms",
    skillTag: "DSA",
    difficulty: "Intermediate",
    estimatedMinutes: 100,
    prerequisites: ["Arrays", "Sorting Algorithms"],
    learningObjectives: [
      "Write bug-free iterative binary search without overflow",
      "Apply binary search on rotated arrays and monotonic answer spaces",
    ],
    conceptExplanation: {
      summary: "Binary search halves a sorted or monotonic search space on every step, achieving O(log n) time.",
      beginnerIntro: "When looking up a name in a phonebook, you open the middle and discard half the book each time.",
      realWorldApps: ["Database B-Tree index lookups", "Git bisect", "Capacity planning / threshold tuning"],
      terminology: [
        { term: "Monotonic Predicate", definition: "A condition that stays false then becomes true (or vice versa) across the range." },
      ],
      commonMisconceptions: [
        "`(low + high) / 2` can overflow 32-bit integers; prefer `low + (high - low) / 2`.",
      ],
    },
    implementations: [
      {
        language: "Java",
        approachName: "Optimal (Iterative Binary Search)",
        code: `public int binarySearch(int[] nums, int target) {\n    int low = 0, high = nums.length - 1;\n    while (low <= high) {\n        int mid = low + (high - low) / 2;\n        if (nums[mid] == target) return mid;\n        if (nums[mid] < target) low = mid + 1;\n        else high = mid - 1;\n    }\n    return -1;\n}`,
        explanation: "Maintains inclusive bounds [low, high] and shrinks the search interval by half each iteration.",
        dryRun: "nums=[1,3,5,7,9], target=7 -> mid=2 (5<7) -> low=3 -> mid=3 (7==7) -> returns 3.",
        timeComplexity: "O(log n)",
        spaceComplexity: "O(1)",
      },
    ],
    assessmentQuestions: [
      {
        question: "Which mid calculation prevents signed 32-bit integer overflow in Java?",
        options: [
          "low + (high - low) / 2",
          "(low + high) / 2",
          "(low * high) / 2",
          "high - low / 2",
        ],
        correctIndex: 0,
        explanation: "Subtracting `low` from `high` before dividing keeps intermediate values within range.",
      },
    ],
  },
  {
    slug: "high-level-design-and-scalability",
    title: "High-Level Design & Scalability",
    subject: "System Design (HLD)",
    skillTag: "System Design",
    difficulty: "Advanced",
    estimatedMinutes: 150,
    prerequisites: ["DBMS", "Computer Networks"],
    learningObjectives: [
      "Design scalable distributed systems using Load Balancers, Caching, Sharding & Message Queues",
      "Apply CAP Theorem and Consistent Hashing to real architectures (URL Shortener, WhatsApp, Uber)",
    ],
    conceptExplanation: {
      summary: "High-Level Design (HLD) focuses on macro-architecture: how clients, API gateways, services, caches, queues, and replicated/sharded databases interact under scale.",
      beginnerIntro: "If LLD is designing the rooms inside a building, HLD is city planning: highways (CDNs), traffic signals (Load Balancers/Rate Limiters), and warehouses (Caches/DB Shards).",
      realWorldApps: ["URL Shortener (TinyURL)", "WhatsApp Real-Time Chat", "YouTube Video Streaming", "Uber Geo-Dispatch"],
      terminology: [
        { term: "CAP Theorem", definition: "In a network partition (P), a distributed store trades off Consistency (C) vs Availability (A)." },
        { term: "Consistent Hashing", definition: "Distributes keys across nodes on a hash ring so adding/removing a node moves minimal keys." },
        { term: "Write-Through vs Write-Behind", definition: "Caching strategies balancing durability against write latency." },
      ],
      commonMisconceptions: [
        "Adding microservices automatically improves performance — it actually adds network latency and operational complexity unless team/scale demands it.",
      ],
    },
    implementations: [
      {
        language: "Java",
        approachName: "Token Bucket Rate Limiter (HLD Core Building Block)",
        code: `public class TokenBucketRateLimiter {\n    private final long capacity;\n    private final double refillPerMs;\n    private double tokens;\n    private long lastRefillMs;\n\n    public TokenBucketRateLimiter(long capacity, double tokensPerSec) {\n        this.capacity = capacity;\n        this.refillPerMs = tokensPerSec / 1000.0;\n        this.tokens = capacity;\n        this.lastRefillMs = System.currentTimeMillis();\n    }\n\n    public synchronized boolean allowRequest() {\n        long now = System.currentTimeMillis();\n        tokens = Math.min(capacity, tokens + (now - lastRefillMs) * refillPerMs);\n        lastRefillMs = now;\n        if (tokens >= 1.0) {\n            tokens -= 1.0;\n            return true;\n        }\n        return false;\n    }\n}`,
        explanation: "Controls bursty API traffic at an API Gateway by refilling tokens continuously up to bucket capacity.",
        dryRun: "capacity=5, refill=1/sec: 5 rapid calls pass (tokens=0); 6th call rejected until 1s passes.",
        timeComplexity: "O(1)",
        spaceComplexity: "O(1)",
      },
    ],
    assessmentQuestions: [
      {
        question: "Which hashing technique minimizes key remapping when cache servers are added or removed?",
        options: ["Consistent Hashing", "Modulo Hashing (key % N)", "SHA-256 without ring", "Random Partitioning"],
        correctIndex: 0,
        explanation: "Consistent hashing only remaps ~K/N keys on average when a node joins or leaves.",
      },
      {
        question: "Why are Message Queues (Kafka/RabbitMQ) used in notification or video processing systems?",
        options: [
          "Decouple producers from slow consumers and absorb traffic spikes asynchronously",
          "Replace primary relational databases for ACID transactions",
          "Eliminate HTTPS encryption overhead",
          "Store static frontend assets",
        ],
        correctIndex: 0,
        explanation: "Queues buffer spikes and allow worker pools to process heavy jobs asynchronously.",
      },
    ],
  },
  {
    slug: "low-level-design-and-design-patterns",
    title: "Low-Level Design & Design Patterns",
    subject: "System Design (LLD)",
    skillTag: "OOP",
    difficulty: "Intermediate",
    estimatedMinutes: 120,
    prerequisites: ["Java / OOP & Exception Handling"],
    learningObjectives: [
      "Apply SOLID principles and Composition over Inheritance",
      "Implement Singleton, Factory, Strategy, Observer, Builder & Repository patterns in Java",
      "Design clean classes & interfaces for Parking Lot, Elevator, Splitwise & BookMyShow",
    ],
    conceptExplanation: {
      summary: "Low-Level Design (LLD) translates requirements into modular classes, interfaces, relationships, and design patterns that stay extensible without rewriting core logic.",
      beginnerIntro: "Good LLD ensures that adding a new payment method (UPI alongside Card) or vehicle type (EV alongside Car) only adds a new class instead of breaking existing `if/else` chains.",
      realWorldApps: ["Parking Lot System", "Splitwise Expense Sharing", "BookMyShow Seat Locking", "Elevator Scheduler"],
      terminology: [
        { term: "Open-Closed Principle (OCP)", definition: "Classes should be open for extension (via interfaces) but closed for modification." },
        { term: "Strategy Pattern", definition: "Encapsulates interchangeable algorithms (e.g., PricingStrategy, PaymentStrategy) behind a common interface." },
        { term: "Observer Pattern", definition: "Pub-sub notification between a subject and multiple dependent listeners." },
      ],
      commonMisconceptions: [
        "Using inheritance everywhere is good OOP — deep inheritance hierarchies are brittle; prefer Composition + Interfaces.",
      ],
    },
    implementations: [
      {
        language: "Java",
        approachName: "Strategy + Factory Pattern (Parking Lot Fee Calculation)",
        code: `interface PricingStrategy {\n    double calculateFee(long hours);\n}\n\nclass CarPricing implements PricingStrategy {\n    public double calculateFee(long hours) { return hours * 20.0; }\n}\n\nclass BikePricing implements PricingStrategy {\n    public double calculateFee(long hours) { return hours * 10.0; }\n}\n\nclass PricingFactory {\n    public static PricingStrategy forVehicle(String type) {\n        return \"BIKE\".equalsIgnoreCase(type) ? new BikePricing() : new CarPricing();\n    }\n}`,
        explanation: "Decouples vehicle fee rules from ParkingLotTicket logic so new vehicle types require zero changes to existing callers.",
        dryRun: "PricingFactory.forVehicle(\"CAR\").calculateFee(3) -> returns 60.0.",
        timeComplexity: "O(1)",
        spaceComplexity: "O(1)",
      },
    ],
    assessmentQuestions: [
      {
        question: "Which SOLID principle states that classes should depend on abstractions rather than concrete implementations?",
        options: [
          "Dependency Inversion Principle (DIP)",
          "Single Responsibility Principle (SRP)",
          "Liskov Substitution Principle (LSP)",
          "Interface Segregation Principle (ISP)",
        ],
        correctIndex: 0,
        explanation: "DIP decouples high-level modules from low-level details using interfaces.",
      },
    ],
  },
];

const SEED_PROBLEMS = [
  {
    slug: "maximum-subarray-kadane",
    topicSlug: "arrays",
    title: "Maximum Subarray",
    difficulty: "Medium",
    statement: "Given an integer array `nums`, find the contiguous subarray with the largest sum, and return its sum.",
    examples: [{ input: "nums = [-2,1,-3,4,-1,2,1,-5,4]", output: "6", explanation: "Subarray [4,-1,2,1] has the largest sum 6." }],
    constraints: ["1 <= nums.length <= 10^5", "-10^4 <= nums[i] <= 10^4"],
    topicTags: ["Array", "Dynamic Programming", "Kadane"],
    companyTags: ["Amazon", "Microsoft", "Google"],
    hints: ["Keep a running sum; reset it whenever extending the previous sum is worse than starting at the current element."],
    editorial: "Kadane's algorithm scans once in O(n) time and O(1) space by tracking `current = max(nums[i], current + nums[i])`.",
    externalUrl: "https://leetcode.com/problems/maximum-subarray/",
    platform: "LeetCode",
    importance: "Must Solve",
    interviewRelevance: "Frequently Asked",
    resources: [
      { platform: "leetcode", resourceType: "practice", url: "https://leetcode.com/problems/maximum-subarray/", verificationStatus: "verified" },
      { platform: "geeksforgeeks", resourceType: "theory", url: "https://www.geeksforgeeks.org/largest-sum-contiguous-subarray/", verificationStatus: "verified" },
    ],
  },
  {
    slug: "two-sum",
    topicSlug: "hashing-and-maps",
    title: "Two Sum",
    difficulty: "Easy",
    statement: "Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.",
    examples: [{ input: "nums = [2,7,11,15], target = 9", output: "[0,1]", explanation: "nums[0] + nums[1] == 9." }],
    constraints: ["2 <= nums.length <= 10^4", "Only one valid answer exists."],
    topicTags: ["Array", "Hash Table"],
    companyTags: ["Amazon", "Google", "Meta"],
    hints: ["Store previously seen numbers and their indices in a HashMap."],
    editorial: "Check `seen.containsKey(target - nums[i])` in O(1) average time per element.",
    externalUrl: "https://leetcode.com/problems/two-sum/",
    platform: "LeetCode",
    importance: "Must Solve",
    interviewRelevance: "Fundamental",
    resources: [
      { platform: "leetcode", resourceType: "practice", url: "https://leetcode.com/problems/two-sum/", verificationStatus: "verified" },
      { platform: "geeksforgeeks", resourceType: "theory", url: "https://www.geeksforgeeks.org/check-if-pair-with-given-sum-exists-in-array/", verificationStatus: "verified" },
    ],
  },
  {
    slug: "search-in-rotated-sorted-array",
    topicSlug: "binary-search",
    title: "Search in Rotated Sorted Array",
    difficulty: "Medium",
    statement: "Given a rotated sorted array of distinct integers `nums` and an integer `target`, return its index or `-1` in O(log n) time.",
    examples: [{ input: "nums = [4,5,6,7,0,1,2], target = 0", output: "4", explanation: "0 is at index 4." }],
    constraints: ["1 <= nums.length <= 5000", "All values are unique."],
    topicTags: ["Array", "Binary Search"],
    companyTags: ["Flipkart", "Microsoft", "Amazon"],
    hints: ["At any mid, at least one half [low..mid] or [mid..high] is guaranteed to be sorted."],
    editorial: "Check which half is sorted (`nums[low] <= nums[mid]`) and whether `target` lies inside that sorted range.",
    externalUrl: "https://leetcode.com/problems/search-in-rotated-sorted-array/",
    platform: "LeetCode",
  },
  {
    slug: "design-url-shortener-hld",
    topicSlug: "high-level-design-and-scalability",
    title: "Design a URL Shortener (TinyURL)",
    difficulty: "Medium",
    statement: "Design a scalable URL shortening service handling 100M daily reads and 1M writes with <20ms redirect latency.",
    examples: [{ input: "POST /shorten { url: 'https://...' }", output: "https://sho.rt/aB3x9Z", explanation: "Base62-encoded unique ID mapped in DB + Redis cache." }],
    constraints: ["301 vs 302 redirect trade-offs", "Collision-free Base62 ID generation", "Read-heavy 100:1 ratio"],
    topicTags: ["HLD", "Caching", "Consistent Hashing"],
    companyTags: ["Amazon", "Google", "Uber"],
    hints: ["Use Base62 encoding of a distributed counter/Snowflake ID and cache hot URLs in Redis."],
    editorial: "Partition by short_code hash across DB shards; use Redis LRU cache in front of DB for 90%+ cache hit rate.",
    externalUrl: "/interview",
    platform: "SmartHire AI",
  },
  {
    slug: "design-parking-lot-lld",
    topicSlug: "low-level-design-and-design-patterns",
    title: "Design a Multi-Floor Parking Lot (LLD)",
    difficulty: "Medium",
    statement: "Design an object-oriented multi-floor parking lot supporting Bike, Car, and EV spots, entry/exit gates, and extensible hourly pricing.",
    examples: [{ input: "parkVehicle(CAR, gate1)", output: "Ticket#104 (Floor 1, Spot C-12)", explanation: "Assigns nearest available compatible spot atomically." }],
    constraints: ["Concurrent gate access safety", "SOLID & Strategy pattern for pricing"],
    topicTags: ["LLD", "SOLID", "Strategy Pattern"],
    companyTags: ["Flipkart", "Swiggy", "Microsoft"],
    hints: ["Separate ParkingSpot, Vehicle, Ticket, Gate, and PricingStrategy into clean interfaces."],
    editorial: "Use Strategy pattern for hourly/weekend pricing, Factory for vehicle-spot matching, and synchronized/lock per floor for concurrency.",
    externalUrl: "/interview",
    platform: "SmartHire AI",
  },
];

let seeded = false;

export async function ensureCurriculumSeeded() {
  if (seeded) return;
  for (const t of SEED_TOPICS) {
    await TopicContent.findOneAndUpdate({ slug: t.slug }, { $setOnInsert: t }, { upsert: true });
  }
  for (const p of SEED_PROBLEMS) {
    await ProblemItem.findOneAndUpdate({ slug: p.slug }, { $setOnInsert: p }, { upsert: true });
  }
  seeded = true;
}

export function slugifyTopic(title) {
  return String(title || "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function getTopicDetailForUser(slug, userId, { bypassLock = false } = {}) {
  await ensureCurriculumSeeded();
  const cleanSlug = slugifyTopic(slug);

  // Strict backend prerequisite lock check against user's active roadmap
  const userModules = await LearningModule.find({ userId }).sort({ createdAt: -1 });
  const matchedMod = userModules.find((m) => slugifyTopic(m.title) === cleanSlug);
  if (!bypassLock && matchedMod && matchedMod.status === "locked") {
    return {
      locked: true,
      title: matchedMod.title,
      missingPrerequisites: matchedMod.prerequisites || [],
      estimatedMinutes: matchedMod.estimatedMinutes || 60,
      message: "Complete the required prerequisite to unlock this lesson.",
      topic: null,
      problems: [],
      userNote: null,
    };
  }

  const [seededTopic, problems, userNote] = await Promise.all([
    TopicContent.findOne({ slug: cleanSlug, isPublished: true }),
    ProblemItem.find({ topicSlug: cleanSlug, isPublished: true }).sort({ difficulty: 1 }),
    UserTopicNote.findOne({ userId, topicSlug: cleanSlug }),
  ]);

  if (seededTopic) {
    return { locked: false, topic: seededTopic, problems, userNote, moduleStatus: matchedMod?.status || "available" };
  }

  // Fallback: build structured topic view from user's LearningModule & LearningTasks
  if (!matchedMod) {
    return { locked: false, topic: null, problems: [], userNote };
  }

  const modTasks = await LearningTask.find({ userId, moduleId: matchedMod._id });
  const fallbackTopic = {
    slug: cleanSlug,
    title: matchedMod.title,
    subject: matchedMod.skillTag || "Core Engineering",
    skillTag: matchedMod.skillTag || "Core",
    difficulty: matchedMod.difficulty || "Intermediate",
    estimatedMinutes: matchedMod.estimatedMinutes || 60,
    prerequisites: matchedMod.prerequisites || [],
    learningObjectives: matchedMod.completionCriteria || [],
    conceptExplanation: {
      summary: matchedMod.whyItMatters || `Master ${matchedMod.title} through structured practice.`,
      beginnerIntro: `Key concepts covered in ${matchedMod.title}: ${(matchedMod.concepts || []).join(", ")}.`,
      realWorldApps: matchedMod.concepts || [],
      terminology: (matchedMod.concepts || []).map((c) => ({
        term: c,
        definition: `Core concept in ${matchedMod.title}.`,
      })),
      commonMisconceptions: matchedMod.commonMistakes || [],
    },
    implementations: [
      {
        language: "Java",
        approachName: "Core Structure & Practice Checklist",
        code: `// Practice checklist for ${matchedMod.title}\n// 1. ${(matchedMod.concepts || ["Review fundamentals"]).join("\n// 2. ")}`,
        explanation: matchedMod.whyItMatters || "",
        dryRun: (matchedMod.interviewQuestions || []).join(" | "),
        timeComplexity: "Varies",
        spaceComplexity: "Varies",
      },
    ],
    assessmentQuestions: (matchedMod.interviewQuestions || []).slice(0, 2).map((q) => ({
      question: q,
      options: [
        "Explain core mechanism, trade-offs & edge cases",
        "Memorize syntax without complexity analysis",
        "Skip input validation",
        "None of the above",
      ],
      correctIndex: 0,
      explanation: `In interviews, always explain the mechanism, trade-offs, and edge cases for: ${q}`,
    })),
  };

  const fallbackProblems = modTasks.map((t) => ({
    _id: t._id,
    slug: slugifyTopic(t.title),
    title: t.title,
    difficulty: t.difficulty === "Beginner" ? "Easy" : t.difficulty === "Advanced" ? "Hard" : "Medium",
    statement: t.description || `Solve ${t.title} and analyze time/space complexity.`,
    topicTags: [matchedMod.skillTag || "Practice"],
    companyTags: [],
    hints: matchedMod.concepts || [],
    editorial: "",
    externalUrl: t.practiceUrl || "",
    platform: t.platform || "LeetCode",
  }));

  return { topic: fallbackTopic, problems: fallbackProblems, userNote };
}

export async function submitTopicAssessment(userId, slug, answers = []) {
  const { topic } = await getTopicDetailForUser(slug, userId);
  if (!topic || !topic.assessmentQuestions?.length) {
    return null;
  }

  const questions = topic.assessmentQuestions;
  let correct = 0;
  const breakdown = questions.map((q, idx) => {
    const selected = Number(answers[idx]);
    const isCorrect = selected === q.correctIndex;
    if (isCorrect) correct += 1;
    return {
      question: q.question,
      selectedIndex: selected,
      correctIndex: q.correctIndex,
      isCorrect,
      explanation: q.explanation,
    };
  });

  const scorePct = Math.round((correct / questions.length) * 100);
  const needsRevision = scorePct < 70;
  const cleanSlug = slugifyTopic(slug);

  const userNote = await UserTopicNote.findOneAndUpdate(
    { userId, topicSlug: cleanSlug },
    {
      $set: {
        lastTopicScore: scorePct,
        needsRevision,
        nextRevisionAt: needsRevision ? new Date(Date.now() + 2 * 86400000) : null,
      },
      $inc: { topicAttempts: 1 },
      $setOnInsert: { userId, topicSlug: cleanSlug },
    },
    { new: true, upsert: true }
  );

  await UserActivity.create({
    userId,
    action: "Topic Assessment",
    details: `${topic.title} — Scored ${scorePct}% (${correct}/${questions.length})`,
  });

  const mastery = await computeAndSaveTopicMastery(userId, cleanSlug);
  return { scorePct, correct, total: questions.length, needsRevision, breakdown, mastery, userNote: mastery.userNote };
}

export async function saveUserTopicNote(userId, slug, payload) {
  const cleanSlug = slugifyTopic(slug);
  const updates = {};
  if (typeof payload.bookmarked === "boolean") updates.bookmarked = payload.bookmarked;
  if (typeof payload.needsRevision === "boolean") updates.needsRevision = payload.needsRevision;
  if (typeof payload.notes === "string") updates.notes = payload.notes;
  if (Array.isArray(payload.importantConcepts)) updates.importantConcepts = payload.importantConcepts;
  if (Array.isArray(payload.flaggedProblems)) updates.flaggedProblems = payload.flaggedProblems;
  if (payload.nextRevisionAt !== undefined) updates.nextRevisionAt = payload.nextRevisionAt;

  return UserTopicNote.findOneAndUpdate(
    { userId, topicSlug: cleanSlug },
    { $set: updates, $setOnInsert: { userId, topicSlug: cleanSlug } },
    { new: true, upsert: true }
  );
}
