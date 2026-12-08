const P = {
  helloWorldGfg: {
    title: "Print Hello World",
    difficulty: "Easy",
    platform: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/problems/start-coding/1",
  },
  dataTypesGfg: {
    title: "Data Types & Size",
    difficulty: "Easy",
    platform: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/problems/data-type-1666706751/1",
  },
  operatorsGfg: {
    title: "Bitwise & Arithmetic Operators",
    difficulty: "Easy",
    platform: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/problems/bitwise-operators/1",
  },
  ifElseGfg: {
    title: "Decision Making (if-else)",
    difficulty: "Easy",
    platform: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/problems/java-if-else-decision-making0924/1",
  },
  fizzBuzzLc: {
    title: "Fizz Buzz",
    difficulty: "Easy",
    platform: "LeetCode",
    url: "https://leetcode.com/problems/fizz-buzz/",
  },
  sumDigitsLc: {
    title: "Add Digits",
    difficulty: "Easy",
    platform: "LeetCode",
    url: "https://leetcode.com/problems/add-digits/",
  },
  fibonacciLc: {
    title: "Fibonacci Number",
    difficulty: "Easy",
    platform: "LeetCode",
    url: "https://leetcode.com/problems/fibonacci-number/",
  },
  powerOfTwoLc: {
    title: "Power of Two",
    difficulty: "Easy",
    platform: "LeetCode",
    url: "https://leetcode.com/problems/power-of-two/",
  },
  largestElementGfg: {
    title: "Largest Element in Array",
    difficulty: "Easy",
    platform: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/problems/largest-element-in-array4009/1",
  },
  twoSumLc: {
    title: "Two Sum",
    difficulty: "Easy",
    platform: "LeetCode",
    url: "https://leetcode.com/problems/two-sum/",
  },
  maxSubarrayLc: {
    title: "Maximum Subarray",
    difficulty: "Medium",
    platform: "LeetCode",
    url: "https://leetcode.com/problems/maximum-subarray/",
  },
  reverseStringLc: {
    title: "Reverse String",
    difficulty: "Easy",
    platform: "LeetCode",
    url: "https://leetcode.com/problems/reverse-string/",
  },
  validPalindromeLc: {
    title: "Valid Palindrome",
    difficulty: "Easy",
    platform: "LeetCode",
    url: "https://leetcode.com/problems/valid-palindrome/",
  },
  validAnagramLc: {
    title: "Valid Anagram",
    difficulty: "Easy",
    platform: "LeetCode",
    url: "https://leetcode.com/problems/valid-anagram/",
  },
  containsDuplicateLc: {
    title: "Contains Duplicate",
    difficulty: "Easy",
    platform: "LeetCode",
    url: "https://leetcode.com/problems/contains-duplicate/",
  },
  validParenthesesLc: {
    title: "Valid Parentheses",
    difficulty: "Easy",
    platform: "LeetCode",
    url: "https://leetcode.com/problems/valid-parentheses/",
  },
  groupAnagramsLc: {
    title: "Group Anagrams",
    difficulty: "Medium",
    platform: "LeetCode",
    url: "https://leetcode.com/problems/group-anagrams/",
  },
  binarySearchLc: {
    title: "Binary Search",
    difficulty: "Easy",
    platform: "LeetCode",
    url: "https://leetcode.com/problems/binary-search/",
  },
  mergeIntervalsLc: {
    title: "Merge Intervals",
    difficulty: "Medium",
    platform: "LeetCode",
    url: "https://leetcode.com/problems/merge-intervals/",
  },
  lruCacheLc: {
    title: "LRU Cache",
    difficulty: "Medium",
    platform: "LeetCode",
    url: "https://leetcode.com/problems/lru-cache/",
  },
  designHashMapLc: {
    title: "Design HashMap",
    difficulty: "Easy",
    platform: "LeetCode",
    url: "https://leetcode.com/problems/design-hashmap/",
  },
  exceptionGfg: {
    title: "Exception Handling Basics",
    difficulty: "Easy",
    platform: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/exceptions-in-java/",
  },
  oopGfg: {
    title: "OOP Concepts & Inheritance",
    difficulty: "Easy",
    platform: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/object-oriented-programming-oops-concept-in-java/",
  },
  sortColorsLc: {
    title: "Sort Colors",
    difficulty: "Medium",
    platform: "LeetCode",
    url: "https://leetcode.com/problems/sort-colors/",
  },
};

function t(
  title,
  difficulty = "Beginner",
  estimatedMinutes = 30,
  subtopics = [],
  keyConcept = "",
  codeExample = "",
  { problems = [], lessons = [], quiz = [] } = {}
) {
  const slug = String(title)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  const resolvedLessons =
    lessons.length > 0
      ? lessons
      : [
          {
            title: `${title} — Core Lesson`,
            theory:
              keyConcept ||
              `Understand ${title} step-by-step: how it works under the hood, when to use it, and how it is tested in technical interviews.`,
            dryRun:
              subtopics.length > 0
                ? `Trace through ${subtopics.slice(0, 3).join(" → ")} step-by-step with sample inputs to verify state changes.`
                : `Walk through each line of the example from top to bottom and track variable values.`,
            commonMistakes: [
              `Skipping edge-case checks (empty input, null/undefined, or boundary values) in ${title}.`,
              `Not analyzing time and space complexity before finalizing your implementation.`,
            ],
            codeExample: codeExample || `// Practice ${title} with clean, modular code and edge-case checks.`,
            expectedOutput: codeExample ? "Program executes cleanly with expected output." : "",
          },
        ];

  const resolvedProblems =
    problems.length > 0 ? problems : [P.twoSumLc, P.largestElementGfg];

  const resolvedQuiz =
    quiz.length > 0
      ? quiz
      : [
          {
            question: `Which practice is most important when applying ${title} in production or interviews?`,
            options: [
              "Handling boundary/edge cases and verifying complexity",
              "Ignoring input validation",
              "Using global mutable state everywhere",
              "Avoiding modular functions",
            ],
            correctIndex: 0,
            explanation: `Always validate boundary cases and reason about time/space trade-offs in ${title}.`,
          },
        ];

  return {
    title,
    slug,
    difficulty,
    estimatedMinutes,
    subtopics,
    keyConcept,
    codeExample,
    lessons: resolvedLessons,
    problems: resolvedProblems,
    quiz: resolvedQuiz,
  };
}

function m(sequence, title, description, difficulty, topics) {
  const estimatedMinutes = topics.reduce((s, item) => s + (item.estimatedMinutes || 30), 0);
  return { sequence, title, description, difficulty, estimatedMinutes, topics };
}

function p(sequence, title, description, modules) {
  return { sequence, title, description, modules };
}

export const LANGUAGE_CURRICULA = {
  java: [
    p(1, "Phase 1: Java Fundamentals", "JVM architecture, variables, operators, and control flow.", [
      m(1, "Introduction to Java", "How Java compiles to bytecode and runs on JVM.", "Beginner", [
        t(
          "JDK, JRE, and JVM Architecture",
          "Beginner",
          25,
          ["Bytecode", "ClassLoader", "JIT Compiler", "Platform Independence"],
          "Java compiles source code (.java) into platform-independent bytecode (.class) executed by the JVM.",
          'public class Main {\n  public static void main(String[] args) {\n    System.out.println("Hello, Java!");\n  }\n}',
          {
            problems: [P.helloWorldGfg, P.dataTypesGfg],
            lessons: [
              {
                title: "How Java Code Compiles and Runs",
                theory:
                  "JDK (Java Development Kit) contains javac + tools. javac compiles .java into .class bytecode. The JVM (part of JRE) loads bytecode via ClassLoader and executes hot paths fast using the JIT compiler.",
                dryRun:
                  "1. Write Main.java -> 2. Run `javac Main.java` to produce Main.class -> 3. Run `java Main` -> JVM invokes static main(String[] args) -> prints Hello, Java!.",
                commonMistakes: [
                  "Class name must match the filename (Main.java -> public class Main).",
                  "Forgetting `static` on main() prevents the JVM from launching without an object instance.",
                ],
                codeExample:
                  'public class Main {\n  public static void main(String[] args) {\n    System.out.println("Hello, Java!");\n  }\n}',
                expectedOutput: "Hello, Java!",
              },
            ],
            quiz: [
              {
                question: "Which component converts Java bytecode into native machine code at runtime?",
                options: ["JIT Compiler inside JVM", "javac", "Javadoc", "JAR packager"],
                correctIndex: 0,
                explanation: "The Just-In-Time (JIT) compiler inside the JVM optimizes hot bytecode into native machine instructions.",
              },
            ],
          }
        ),
        t(
          "Variables and Data Types",
          "Beginner",
          30,
          ["Primitive Types", "Non-Primitive Types", "Type Casting", "Constants & Scope"],
          "Primitives store values directly on the stack; reference types point to heap objects.",
          'int count = 42;\ndouble price = 19.99;\nfinal String ROLE = "SDE";\nSystem.out.println(ROLE + ": " + count);',
          {
            problems: [P.dataTypesGfg, P.sumDigitsLc],
            quiz: [
              {
                question: "Which of these is NOT a Java primitive data type?",
                options: ["String", "int", "boolean", "double"],
                correctIndex: 0,
                explanation: "String is a reference class in java.lang, whereas int, boolean, and double are primitives.",
              },
            ],
          }
        ),
      ]),
      m(2, "Operators & Control Flow", "Decision making and loops in Java.", "Beginner", [
        t(
          "Operators & Expressions",
          "Beginner",
          25,
          ["Arithmetic", "Relational", "Logical", "Bitwise", "Ternary"],
          "Understand operator precedence and short-circuit evaluation in && and ||.",
          "int a = 10, b = 3;\nSystem.out.println(a / b); // 3 (integer division)\nSystem.out.println((a > b) ? a : b); // 10",
          { problems: [P.operatorsGfg, P.powerOfTwoLc] }
        ),
        t(
          "Conditionals & Loops",
          "Beginner",
          35,
          ["if-else", "switch", "for loop", "while & do-while", "break & continue"],
          "Choose for-loops for known bounds and while-loops for condition-driven iteration.",
          "for (int i = 1; i <= 5; i++) {\n  if (i % 2 == 0) continue;\n  System.out.print(i + \" \");\n}",
          { problems: [P.ifElseGfg, P.fizzBuzzLc] }
        ),
      ]),
    ]),
    p(2, "Phase 2: Core Programming", "Methods, recursion, arrays, and strings.", [
      m(1, "Methods & Recursion", "Modular functions and call-stack recursion.", "Beginner", [
        t(
          "Methods & Method Overloading",
          "Beginner",
          30,
          ["Parameters", "Return Types", "Compile-time Overloading"],
          "Java passes object references by value.",
          "static int add(int a, int b) { return a + b; }\nstatic double add(double a, double b) { return a + b; }",
          { problems: [P.sumDigitsLc, P.powerOfTwoLc] }
        ),
        t(
          "Recursion Fundamentals",
          "Intermediate",
          40,
          ["Base Case", "Recursive Case", "Call Stack Trace"],
          "Every recursive method needs a terminating base case to prevent StackOverflowError.",
          "static int fib(int n) {\n  if (n <= 1) return n;\n  return fib(n - 1) + fib(n - 2);\n}",
          { problems: [P.fibonacciLc, P.powerOfTwoLc] }
        ),
      ]),
      m(2, "Arrays & Strings", "Contiguous arrays and immutable Strings.", "Intermediate", [
        t(
          "1D & Multidimensional Arrays",
          "Beginner",
          35,
          ["Declaration", "Traversal", "2D Matrices"],
          "Arrays store homogeneous elements in contiguous memory with O(1) index access.",
          "int[] nums = {2, 7, 11, 15};\nfor (int x : nums) System.out.println(x);",
          { problems: [P.largestElementGfg, P.twoSumLc, P.maxSubarrayLc] }
        ),
        t(
          "Strings & StringBuilder",
          "Intermediate",
          35,
          ["String Pool", "Immutability", "StringBuilder Performance"],
          "Use StringBuilder inside loops to avoid O(n^2) String allocations.",
          'StringBuilder sb = new StringBuilder("hello");\nsb.reverse();\nSystem.out.println(sb.toString());',
          { problems: [P.reverseStringLc, P.validPalindromeLc, P.validAnagramLc] }
        ),
      ]),
    ]),
    p(3, "Phase 3: Object-Oriented Programming", "Core OOP pillars in Java.", [
      m(1, "Classes, Objects & Pillars", "Encapsulation, Inheritance, Polymorphism, Abstraction.", "Intermediate", [
        t(
          "Classes, Constructors & this/static",
          "Intermediate",
          35,
          ["Constructors", "this keyword", "static members"],
          "Constructors initialize object state; static members belong to the class rather than any instance.",
          "",
          { problems: [P.oopGfg, P.designHashMapLc] }
        ),
        t(
          "Inheritance & Polymorphism",
          "Intermediate",
          40,
          ["extends", "Method Overriding", "Dynamic Dispatch", "super"],
          "Runtime polymorphism resolves overridden methods based on the actual object type on the heap.",
          "",
          { problems: [P.oopGfg] }
        ),
        t(
          "Abstraction, Interfaces & Access Modifiers",
          "Intermediate",
          40,
          ["abstract class", "interface", "public/protected/private"],
          "Program to interfaces to decouple contract from implementation.",
          "",
          { problems: [P.oopGfg, P.lruCacheLc] }
        ),
      ]),
    ]),
    p(4, "Phase 4: Intermediate Java", "Exceptions, Collections, Generics, and I/O.", [
      m(1, "Exceptions & Collections Framework", "List, Set, Map, and Generics.", "Intermediate", [
        t(
          "Exception Handling",
          "Intermediate",
          30,
          ["try-catch-finally", "Checked vs Unchecked", "Custom Exceptions"],
          "Use try-with-resources for AutoCloseable streams to prevent resource leaks.",
          "",
          { problems: [P.exceptionGfg] }
        ),
        t(
          "Collections: List, Set & Map",
          "Intermediate",
          45,
          ["ArrayList vs LinkedList", "HashSet", "HashMap & hashing", "Comparable vs Comparator"],
          "HashMap offers average O(1) lookup via hashCode() and equals().",
          "",
          { problems: [P.twoSumLc, P.containsDuplicateLc, P.groupAnagramsLc, P.validParenthesesLc] }
        ),
        t(
          "Generics & File Handling",
          "Intermediate",
          35,
          ["Generic Classes", "Wildcards", "BufferedReader & Serialization"],
          "Generics enforce compile-time type safety without casting.",
          "",
          { problems: [P.designHashMapLc] }
        ),
      ]),
    ]),
    p(5, "Phase 5: Advanced Java", "Concurrency, Streams, and JVM internals.", [
      m(1, "Concurrency & Functional Java", "Multithreading, Lambdas, Streams, and GC.", "Advanced", [
        t(
          "Multithreading & Executor Framework",
          "Advanced",
          50,
          ["Thread & Runnable", "synchronized", "ExecutorService", "CompletableFuture"],
          "Prefer ExecutorService thread pools over manually spawning raw Thread objects.",
          "",
          { problems: [P.lruCacheLc] }
        ),
        t(
          "Lambda Expressions, Stream API & Optional",
          "Advanced",
          45,
          ["Functional Interfaces", "map/filter/reduce", "Optional null-safety"],
          "Streams process collections declaratively with lazy intermediate operations.",
          "",
          { problems: [P.groupAnagramsLc, P.mergeIntervalsLc] }
        ),
        t(
          "JVM Internals & Garbage Collection",
          "Advanced",
          45,
          ["Heap vs Stack", "Mark-and-Sweep", "G1GC"],
          "Understand Young/Old generations and GC pause trade-offs.",
          "",
          { problems: [P.lruCacheLc] }
        ),
      ]),
    ]),
  ],

  c: [
    p(1, "Phase 1: C Foundations", "Compilation, types, operators, and control flow.", [
      m(1, "Basics & Control Flow", "GCC compilation, variables, and loops.", "Beginner", [
        t("Structure of a C Program & Compilation", "Beginner", 25, ["Preprocessor", "Compiler", "Linker", "printf/scanf"], "C compiles directly to native machine code via preprocessor, compiler, assembler, and linker.", '#include <stdio.h>\nint main() {\n  printf("Hello, C!\\n");\n  return 0;\n}', { problems: [P.helloWorldGfg] }),
        t("Data Types, Operators & Control Flow", "Beginner", 35, ["int/float/char", "sizeof", "if-else", "for/while"], "Always initialize variables in C because uninitialized stack variables hold garbage values.", "", { problems: [P.dataTypesGfg, P.fizzBuzzLc] }),
      ]),
    ]),
    p(2, "Phase 2: Pointers & Memory", "Memory addresses, pointers, and dynamic allocation.", [
      m(1, "Pointers, Arrays & Strings", "Pointer arithmetic and C-strings.", "Intermediate", [
        t("Pointers & Pointer Arithmetic", "Intermediate", 45, ["Address-of &", "Dereference *", "Null Pointers"], "A pointer stores a memory address; incrementing an int* advances by sizeof(int) bytes.", "", { problems: [P.reverseStringLc, P.largestElementGfg] }),
        t("Dynamic Memory (malloc, calloc, free)", "Intermediate", 40, ["Heap vs Stack", "Memory Leaks", "Dangling Pointers"], "Every malloc/calloc must be paired with free() and set to NULL afterward.", "", { problems: [P.twoSumLc, P.maxSubarrayLc] }),
      ]),
      m(2, "Structs, Unions & File I/O", "Composite types and file streams.", "Intermediate", [
        t("Structures, Unions & Typedef", "Intermediate", 35, ["struct padding", "arrow operator ->", "enums"], "Structs group heterogeneous fields; unions share memory across members.", "", { problems: [P.validPalindromeLc] }),
        t("File Handling in C", "Intermediate", 30, ["fopen/fclose", "fread/fwrite", "Binary files"], "Always check if fopen() returns NULL before reading or writing.", "", { problems: [P.sumDigitsLc] }),
      ]),
    ]),
  ],

  cpp: [
    p(1, "Phase 1: C++ Core & Memory", "Modern C++ basics, references, and pointers.", [
      m(1, "Syntax, References & Functions", "I/O streams, references vs pointers.", "Beginner", [
        t("C++ Basics & References", "Beginner", 30, ["cin/cout", "Pass by Reference", "auto & const"], "Pass large objects by `const T&` to avoid unnecessary copies.", "", { problems: [P.helloWorldGfg, P.fizzBuzzLc] }),
        t("Pointers & Smart Pointers", "Intermediate", 45, ["unique_ptr", "shared_ptr", "RAII"], "Prefer std::unique_ptr and std::make_unique over raw new/delete.", "", { problems: [P.reverseStringLc, P.binarySearchLc] }),
      ]),
    ]),
    p(2, "Phase 2: OOP & Templates", "Classes, virtual functions, and generic programming.", [
      m(1, "Object-Oriented C++", "Constructors, destructors, virtual dispatch.", "Intermediate", [
        t("Classes, Destructors & Rule of Five", "Intermediate", 40, ["Copy Constructor", "Move Semantics"], "RAII ties resource lifetime to object scope.", "", { problems: [P.designHashMapLc] }),
        t("Inheritance & Virtual Functions", "Intermediate", 40, ["vtable", "Pure Virtual", "Polymorphism"], "Base classes with virtual functions should always declare a virtual destructor.", "", { problems: [P.lruCacheLc] }),
      ]),
    ]),
    p(3, "Phase 3: Standard Template Library (STL)", "Containers, iterators, and algorithms.", [
      m(1, "STL Containers & Algorithms", "vector, map, unordered_map, sort.", "Intermediate", [
        t("Sequence & Associative Containers", "Intermediate", 45, ["vector", "deque", "set/map", "unordered_map"], "unordered_map gives O(1) average lookup; map maintains sorted keys in O(log n).", "", { problems: [P.twoSumLc, P.containsDuplicateLc, P.groupAnagramsLc] }),
        t("Iterators, Lambdas & <algorithm>", "Advanced", 45, ["sort", "lower_bound/upper_bound", "Lambda captures"], "Use std::sort and std::lower_bound for O(n log n) sorting and O(log n) search.", "", { problems: [P.binarySearchLc, P.mergeIntervalsLc, P.sortColorsLc] }),
      ]),
    ]),
  ],

  python: [
    p(1, "Phase 1: Python Foundations", "Clean syntax, data types, and control flow.", [
      m(1, "Core Syntax & Built-in Types", "Variables, strings, and control structures.", "Beginner", [
        t("Variables, Types & String Formatting", "Beginner", 25, ["Dynamic Typing", "f-strings", "Slicing"], "Python variables are name bindings to objects; strings are immutable sequences.", 'name = "SmartHire"\nprint(f"Learning {name[::-1]}")', { problems: [P.helloWorldGfg, P.reverseStringLc] }),
        t("Control Flow & Comprehensions", "Beginner", 35, ["if/elif/else", "for/while", "List Comprehensions"], "List comprehensions provide concise, readable O(n) transformations.", "squares = [x * x for x in range(5) if x % 2 == 0]\nprint(squares)", { problems: [P.fizzBuzzLc, P.sumDigitsLc] }),
      ]),
    ]),
    p(2, "Phase 2: Data Structures & Functions", "Lists, dicts, sets, functions, and modules.", [
      m(1, "Collections & Functions", "Pythonic data structures and *args/**kwargs.", "Beginner", [
        t("Lists, Tuples, Sets & Dictionaries", "Beginner", 40, ["Mutability", "Hashability", "Dict methods"], "Sets and dicts use hash tables for O(1) average membership checks.", "", { problems: [P.twoSumLc, P.containsDuplicateLc, P.validAnagramLc] }),
        t("Functions, *args, **kwargs & Lambdas", "Intermediate", 35, ["Closures", "Default Args", "Modules & venv"], "Never use a mutable list/dict as a default function argument.", "", { problems: [P.fibonacciLc, P.validParenthesesLc] }),
      ]),
    ]),
    p(3, "Phase 3: OOP & Advanced Python", "Classes, decorators, generators, and async.", [
      m(1, "OOP, Decorators & Generators", "Dunder methods and lazy iteration.", "Intermediate", [
        t("Classes, Dunder Methods & Inheritance", "Intermediate", 40, ["__init__", "__repr__", "@dataclass"], "Use @dataclass for clean value-holding classes without boilerplate.", "", { problems: [P.designHashMapLc] }),
        t("Decorators, Generators & Context Managers", "Advanced", 45, ["yield", "with statement", "functools.wraps"], "Generators yield items lazily using O(1) memory instead of materializing full lists.", "", { problems: [P.lruCacheLc, P.groupAnagramsLc] }),
      ]),
    ]),
  ],

  javascript: [
    p(1, "Phase 1: JS Fundamentals", "Variables, types, functions, and DOM.", [
      m(1, "Core Language & ES6+", "let/const, coercion, and functions.", "Beginner", [
        t("Variables (var/let/const) & Data Types", "Beginner", 30, ["Hoisting", "TDZ", "=== vs =="], "Prefer const by default and let for reassigned bindings; always use === for strict equality.", "", { problems: [P.fizzBuzzLc, P.containsDuplicateLc] }),
        t("Functions, Arrow Functions & Arrays", "Beginner", 35, ["map/filter/reduce", "Destructuring", "Spread/Rest"], "Array methods map/filter/reduce avoid mutating the original array.", "", { problems: [P.twoSumLc, P.reverseStringLc] }),
      ]),
    ]),
    p(2, "Phase 2: Execution & Async JS", "Closures, prototypes, promises, and event loop.", [
      m(1, "Scope, Closures & Prototypes", "How JS resolves variables and 'this'.", "Intermediate", [
        t("Execution Context, Scope & Closures", "Intermediate", 40, ["Lexical Scope", "Closure Use-cases"], "A closure lets an inner function remember variables from its outer lexical scope.", "", { problems: [P.validParenthesesLc] }),
        t("this Keyword, call/apply/bind & Prototypes", "Intermediate", 40, ["Prototype Chain", "ES6 Classes"], "Arrow functions inherit `this` lexically; regular functions bind `this` at call-time.", "", { problems: [P.lruCacheLc] }),
      ]),
      m(2, "Asynchronous JavaScript", "Event loop, Promises, and async/await.", "Intermediate", [
        t("Event Loop, Microtasks & Macrotasks", "Intermediate", 40, ["Call Stack", "Microtask Queue"], "Promise .then() callbacks run in the microtask queue before setTimeout macrotasks.", "", { problems: [P.validAnagramLc] }),
        t("Promises & async/await Error Handling", "Intermediate", 35, ["Promise.all", "try/catch"], "Always wrap await calls in try/catch and run independent promises with Promise.all.", "", { problems: [P.mergeIntervalsLc] }),
      ]),
    ]),
  ],

  typescript: [
    p(1, "Phase 1: TypeScript Foundations", "Static types, interfaces, and compiler.", [
      m(1, "Type System Basics", "Inference, unions, and interfaces.", "Beginner", [
        t("Primitive, Union & Intersection Types", "Beginner", 30, ["type vs interface", "any vs unknown", "never"], "Use `unknown` instead of `any` when the type is dynamic, then narrow safely.", "", { problems: [P.twoSumLc, P.validPalindromeLc] }),
        t("Type Narrowing & Type Guards", "Intermediate", 35, ["typeof", "in", "Discriminated Unions"], "Discriminated unions make state machines exhaustive and compile-time safe.", "", { problems: [P.validParenthesesLc] }),
      ]),
    ]),
    p(2, "Phase 2: Generics & Utility Types", "Reusable type-safe abstractions.", [
      m(1, "Generics & Advanced Types", "Constraints, keyof, Partial, Pick, Omit.", "Intermediate", [
        t("Generics & Constraints", "Intermediate", 40, ["Generic Functions", "extends keyof"], "Generics preserve input-to-output type relationships across reusable utilities.", "", { problems: [P.binarySearchLc] }),
        t("Built-in Utility & Mapped Types", "Advanced", 40, ["Partial/Required", "Pick/Omit", "Record", "Conditional Types"], "Leverage Pick/Omit/Partial instead of duplicating interface definitions.", "", { problems: [P.groupAnagramsLc] }),
      ]),
    ]),
  ],

  csharp: [
    p(1, "Phase 1: C# & .NET Basics", "Types, control flow, and OOP.", [
      m(1, "Core C# & OOP", "Value vs reference types, classes, properties.", "Beginner", [
        t("C# Types, Properties & Records", "Beginner", 35, ["Value vs Reference", "Nullable Types", "Properties"], "Structs are value types; classes are reference types on the managed heap.", "", { problems: [P.fizzBuzzLc, P.twoSumLc] }),
        t("OOP, Interfaces & Generics", "Intermediate", 40, ["Inheritance", "Interfaces", "Generic Collections"], "Use List<T> and Dictionary<K,V> for type-safe collections without boxing.", "", { problems: [P.validParenthesesLc, P.containsDuplicateLc] }),
      ]),
    ]),
    p(2, "Phase 2: LINQ & Async C#", "Querying data and asynchronous tasks.", [
      m(1, "LINQ, Delegates & async/await", "Modern C# idioms.", "Intermediate", [
        t("Delegates, Events & LINQ", "Intermediate", 45, ["Func/Action", "Where/Select/GroupBy"], "LINQ queries use deferred execution until enumerated.", "", { problems: [P.groupAnagramsLc] }),
        t("Asynchronous Programming with Task", "Advanced", 40, ["async/await", "CancellationToken"], "Avoid `async void` except for event handlers; always return Task or Task<T>.", "", { problems: [P.lruCacheLc] }),
      ]),
    ]),
  ],

  go: [
    p(1, "Phase 1: Go Basics", "Packages, slices, maps, and structs.", [
      m(1, "Syntax, Slices & Structs", "Clean procedural & struct-based Go.", "Beginner", [
        t("Packages, Variables & Control Flow", "Beginner", 25, ["Zero Values", "Short Declaration :=", "for"], "Go has zero-values for all types and uses `for` as its sole loop keyword.", "", { problems: [P.fizzBuzzLc] }),
        t("Arrays, Slices, Maps & Structs", "Beginner", 40, ["Slice internals (len/cap)", "Maps", "Methods"], "Slices are lightweight descriptors (pointer, len, cap) over an underlying array.", "", { problems: [P.twoSumLc, P.containsDuplicateLc, P.maxSubarrayLc] }),
      ]),
    ]),
    p(2, "Phase 2: Interfaces & Concurrency", "Implicit interfaces, errors, goroutines, channels.", [
      m(1, "Interfaces & Error Handling", "Idiomatic Go error returns.", "Intermediate", [
        t("Interfaces & Explicit Error Handling", "Intermediate", 35, ["error interface", "defer/panic/recover"], "Go interfaces are satisfied implicitly without an `implements` keyword.", "", { problems: [P.validParenthesesLc] }),
      ]),
      m(2, "Goroutines & Channels", "CSP concurrency model.", "Advanced", [
        t("Goroutines, Channels & select", "Advanced", 50, ["Buffered vs Unbuffered", "WaitGroup", "context"], "Share memory by communicating over channels; always propagate context.Context for cancellation.", "", { problems: [P.lruCacheLc] }),
      ]),
    ]),
  ],

  php: [
    p(1, "Phase 1: PHP Fundamentals", "Syntax, arrays, forms, and functions.", [
      m(1, "Core PHP & Arrays", "Associative arrays and string functions.", "Beginner", [
        t("PHP Syntax, Types & Superglobals", "Beginner", 30, ["$_GET/$_POST", "Type Juggling", "Strict Types"], "Enable `declare(strict_types=1);` in modern PHP files to catch type mismatches early.", "", { problems: [P.fizzBuzzLc] }),
        t("Indexed & Associative Arrays", "Beginner", 35, ["foreach", "array_map/array_filter"], "PHP arrays behave as ordered hash maps supporting both integer and string keys.", "", { problems: [P.twoSumLc, P.validAnagramLc] }),
      ]),
    ]),
    p(2, "Phase 2: OOP & Composer", "Modern PHP 8+ OOP and autoloading.", [
      m(1, "OOP, Namespaces & PDO", "Classes, traits, and safe DB queries.", "Intermediate", [
        t("Classes, Traits & Namespaces", "Intermediate", 40, ["PSR-4 Autoloading", "Traits", "Composer"], "Traits let classes reuse horizontal behavior without multiple inheritance.", "", { problems: [P.validPalindromeLc] }),
        t("Error Handling & PDO Prepared Statements", "Intermediate", 35, ["Exceptions", "SQL Injection Prevention"], "Always use PDO prepared statements with bound parameters for SQL queries.", "", { problems: [P.groupAnagramsLc] }),
      ]),
    ]),
  ],

  kotlin: [
    p(1, "Phase 1: Kotlin Foundations", "Null safety, val/var, and functions.", [
      m(1, "Basics & Null Safety", "Eliminating NullPointerExceptions.", "Beginner", [
        t("val/var, Control Flow & Null Safety", "Beginner", 35, ["?.", "?:", "!!", "when expression"], "Prefer `val` (immutable) and safe calls `?.` with Elvis `?:` over `!!`.", "", { problems: [P.fizzBuzzLc, P.validPalindromeLc] }),
        t("Functions, Lambdas & Collections", "Intermediate", 35, ["Extension Functions", "Higher-Order Functions"], "Extension functions add utility methods to existing classes cleanly.", "", { problems: [P.twoSumLc, P.containsDuplicateLc] }),
      ]),
    ]),
    p(2, "Phase 2: OOP & Coroutines", "Data classes, sealed classes, and structured concurrency.", [
      m(1, "Data/Sealed Classes & Coroutines", "Modern Kotlin features.", "Intermediate", [
        t("Data Classes, Sealed Classes & Objects", "Intermediate", 35, ["companion object", "enum vs sealed"], "Sealed classes model restricted state hierarchies with exhaustive `when` checks.", "", { problems: [P.validParenthesesLc] }),
        t("Kotlin Coroutines & Flow", "Advanced", 45, ["suspend", "Dispatchers", "StateFlow"], "Use structured concurrency (`coroutineScope`) so child coroutines never leak.", "", { problems: [P.lruCacheLc] }),
      ]),
    ]),
  ],

  swift: [
    p(1, "Phase 1: Swift Foundations", "Optionals, collections, and value types.", [
      m(1, "Basics & Optionals", "Safe handling of missing values.", "Beginner", [
        t("let/var, Optionals & Optional Binding", "Beginner", 35, ["if let", "guard let", "nil-coalescing ??"], "Use `guard let` for early exits instead of deeply nested `if let` blocks.", "", { problems: [P.fizzBuzzLc, P.validPalindromeLc] }),
        t("Structs vs Classes & Protocols", "Intermediate", 40, ["Value Semantics", "Protocol-Oriented Design"], "Swift prefers value-type structs and protocol extensions over deep class inheritance.", "", { problems: [P.twoSumLc] }),
      ]),
    ]),
    p(2, "Phase 2: Closures & Concurrency", "ARC memory management and async/await.", [
      m(1, "Closures, ARC & Swift Concurrency", "Preventing retain cycles and writing async code.", "Intermediate", [
        t("Closures & Automatic Reference Counting", "Intermediate", 40, ["weak/unowned", "Trailing Closures"], "Use `[weak self]` capture lists in escaping closures to prevent retain cycles.", "", { problems: [P.validParenthesesLc] }),
        t("Error Handling & async/await Actors", "Advanced", 40, ["do-try-catch", "Task", "Actor isolation"], "Actors protect mutable state from data races across concurrent tasks.", "", { problems: [P.lruCacheLc] }),
      ]),
    ]),
  ],

  rust: [
    p(1, "Phase 1: Rust Core", "Cargo, variables, types, and control flow.", [
      m(1, "Getting Started with Rust", "Immutability by default and pattern matching.", "Beginner", [
        t("Cargo, Mutability & Data Types", "Beginner", 30, ["let vs let mut", "Shadowing", "Tuples & Arrays"], "Bindings are immutable by default; opt into mutability explicitly with `mut`.", "", { problems: [P.fizzBuzzLc, P.twoSumLc] }),
        t("Structs, Enums & Pattern Matching", "Intermediate", 40, ["match", "Option<T>", "Result<T, E>"], "Rust eliminates null with Option<T> and forces explicit error handling via Result<T, E>.", "", { problems: [P.validParenthesesLc, P.binarySearchLc] }),
      ]),
    ]),
    p(2, "Phase 2: Ownership & Lifetimes", "Rust's signature memory safety model.", [
      m(1, "Ownership, Borrowing & Lifetimes", "Compile-time memory safety without GC.", "Advanced", [
        t("Ownership Rules & Move Semantics", "Intermediate", 45, ["Stack vs Heap", "Copy vs Move"], "Each value has a single owner; assigning non-Copy types moves ownership.", "", { problems: [P.reverseStringLc] }),
        t("References, Borrowing & Lifetimes", "Advanced", 55, ["&T vs &mut T", "Borrow Checker", "Lifetime Annotations"], "You can have either multiple shared `&T` references OR one exclusive `&mut T` reference.", "", { problems: [P.maxSubarrayLc] }),
        t("Traits, Generics & Concurrency", "Advanced", 50, ["Trait Bounds", "Send/Sync", "Fearless Concurrency"], "Send and Sync marker traits enforce thread safety at compile time.", "", { problems: [P.mergeIntervalsLc] }),
      ]),
    ]),
  ],

  ruby: [
    p(1, "Phase 1: Ruby Fundamentals", "Everything is an object.", [
      m(1, "Core Ruby & Collections", "Strings, symbols, arrays, and hashes.", "Beginner", [
        t("Objects, Symbols & Control Flow", "Beginner", 30, ["Symbols vs Strings", "unless", "Truthiness"], "Only `false` and `nil` are falsy in Ruby; Symbols are immutable interned identifiers.", "", { problems: [P.fizzBuzzLc, P.validPalindromeLc] }),
        t("Arrays, Hashes & Enumerables", "Beginner", 35, ["each", "map", "select", "reduce"], "Enumerable methods provide expressive functional collection pipelines.", "", { problems: [P.twoSumLc, P.containsDuplicateLc] }),
      ]),
    ]),
    p(2, "Phase 2: Blocks, OOP & Mixins", "Blocks, Procs, Lambdas, and Modules.", [
      m(1, "Blocks, Modules & Mixins", "Idiomatic Ruby patterns.", "Intermediate", [
        t("Blocks, Procs & Lambdas", "Intermediate", 35, ["yield", "Closure differences"], "Lambdas check argument arity strictly and return from themselves, unlike Procs.", "", { problems: [P.validAnagramLc] }),
        t("Classes, Modules & Mixins", "Intermediate", 35, ["include vs extend", "attr_accessor"], "`include` adds module methods as instance methods; `extend` adds them as class methods.", "", { problems: [P.groupAnagramsLc] }),
      ]),
    ]),
  ],

  dart: [
    p(1, "Phase 1: Dart Fundamentals", "Sound null safety, types, and functions.", [
      m(1, "Core Dart & Null Safety", "Variables, collections, and functions.", "Beginner", [
        t("Variables, Sound Null Safety & Control Flow", "Beginner", 30, ["final vs const", "late", "?/!"], "`final` is set once at runtime; `const` is a compile-time constant.", "", { problems: [P.fizzBuzzLc, P.validPalindromeLc] }),
        t("Lists, Sets, Maps & Functions", "Beginner", 30, ["Named Params", "Arrow Functions"], "Use named parameters with `required` for readable, self-documenting APIs.", "", { problems: [P.twoSumLc, P.containsDuplicateLc] }),
      ]),
    ]),
    p(2, "Phase 2: OOP & Async Dart", "Classes, mixins, Futures, and Streams.", [
      m(1, "Classes, Mixins & Async Programming", "Building reactive Dart code.", "Intermediate", [
        t("Classes, Constructors & Mixins", "Intermediate", 35, ["Factory Constructors", "with mixin"], "Factory constructors can return cached instances or subtypes.", "", { problems: [P.validParenthesesLc] }),
        t("Futures, async/await & Streams", "Intermediate", 40, ["Future", "Stream", "Isolates"], "Futures represent a single async value; Streams emit a sequence of async events.", "", { problems: [P.mergeIntervalsLc] }),
      ]),
    ]),
  ],

  r: [
    p(1, "Phase 1: R Fundamentals", "Vectors, matrices, factors, and data frames.", [
      m(1, "Data Structures in R", "Vectorized operations and indexing.", "Beginner", [
        t("Vectors, Matrices & Factors", "Beginner", 35, ["c()", "Vectorization", "Recycling Rules"], "R is 1-indexed and performs arithmetic element-wise across vectors.", "", { problems: [P.largestElementGfg, P.sumDigitsLc] }),
        t("Lists & Data Frames", "Beginner", 35, ["Indexing", "Subsetting", "NA handling"], "Always pass `na.rm = TRUE` to summary functions when data contains missing values.", "", { problems: [P.containsDuplicateLc] }),
      ]),
    ]),
    p(2, "Phase 2: Functional R & Data Analysis", "Apply family, functions, and tidy data.", [
      m(1, "Functions & Apply Family", "Writing clean statistical scripts.", "Intermediate", [
        t("Functions, Control Flow & apply/lapply/sapply", "Intermediate", 40, ["Vectorized loops", "Data cleaning"], "Prefer vectorized operations and `lapply`/`vapply` over slow R `for` loops.", "", { problems: [P.twoSumLc] }),
        t("Exploratory Data Analysis & Visualization", "Intermediate", 40, ["Summary Stats", "Data Pipelines"], "Inspect distributions, outliers, and missingness before modeling.", "", { problems: [P.maxSubarrayLc] }),
      ]),
    ]),
  ],
};
