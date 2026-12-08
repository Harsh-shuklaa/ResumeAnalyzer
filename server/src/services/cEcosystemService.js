import Subject from "../models/subjectLibrary/Subject.js";
import CurriculumPhase from "../models/subjectLibrary/CurriculumPhase.js";
import CurriculumModule from "../models/subjectLibrary/CurriculumModule.js";
import CurriculumTopic from "../models/subjectLibrary/CurriculumTopic.js";
import Lesson from "../models/subjectLibrary/Lesson.js";
import Question from "../models/subjectLibrary/Question.js";
import LearningResource from "../models/subjectLibrary/LearningResource.js";
import {
  MULTI_ECOSYSTEM_CATEGORIES,
  MULTI_ECOSYSTEM_INVENTORY,
  PRIORITY_CURRICULA,
} from "./multiLanguageEcosystemData.js";

export const C_ECOSYSTEM_CATEGORIES = [
  "GUI Development",
  "Game Development",
  "Graphics Programming",
  "Networking",
  "Embedded Systems",
  "Operating System Development",
  "Testing Frameworks",
  "Build Systems",
  "Database Connectivity",
  "Multimedia Development",
  "Compiler and Development Tools",
];

export const C_ECOSYSTEM_INVENTORY = [
  // 1. GUI Development
  {
    name: "GTK",
    slug: "c-eco-gtk",
    entityType: "Library",
    ecosystemCategory: "GUI Development",
    platformSupport: "Linux, Windows, macOS",
    officialDocsUrl: "https://docs.gtk.org/gtk4/",
    description: "Cross-platform C widget toolkit for creating native desktop graphical user interfaces.",
  },
  {
    name: "IUP",
    slug: "c-eco-iup",
    entityType: "Library",
    ecosystemCategory: "GUI Development",
    platformSupport: "Windows, Linux (GTK), macOS",
    officialDocsUrl: "https://www.tecgraf.puc-rio.br/iup/",
    description: "Lightweight portable C GUI toolkit using native platform controls.",
  },
  {
    name: "Nuklear",
    slug: "c-eco-nuklear",
    entityType: "Library",
    ecosystemCategory: "GUI Development",
    platformSupport: "Cross-platform (Single-header ANSI C)",
    officialDocsUrl: "https://immediate-mode-ui.github.io/Nuklear/doc/index.html",
    description: "Minimal-state immediate mode GUI toolkit written in ANSI C with zero dependencies.",
  },
  {
    name: "Win32 API",
    slug: "c-eco-win32-api",
    entityType: "API",
    ecosystemCategory: "GUI Development",
    platformSupport: "Windows",
    officialDocsUrl: "https://learn.microsoft.com/en-us/windows/win32/",
    description: "Core C-compatible Windows system and GUI programming interface.",
  },

  // 2. Game Development
  {
    name: "raylib",
    slug: "c-eco-raylib",
    entityType: "Library",
    ecosystemCategory: "Game Development",
    platformSupport: "Windows, Linux, macOS, WebAssembly",
    officialDocsUrl: "https://www.raylib.com/cheatsheet/cheatsheet.html",
    description: "Simple, easy-to-use C99 library for 2D and 3D videogames programming.",
  },
  {
    name: "SDL",
    slug: "c-eco-sdl",
    entityType: "Library",
    ecosystemCategory: "Game Development",
    platformSupport: "Windows, Linux, macOS, iOS, Android",
    officialDocsUrl: "https://wiki.libsdl.org/SDL2/FrontPage",
    description: "Simple DirectMedia Layer — low-level C access to audio, keyboard, mouse, and 2D/3D hardware.",
  },
  {
    name: "Allegro",
    slug: "c-eco-allegro",
    entityType: "Library",
    ecosystemCategory: "Game Development",
    platformSupport: "Windows, Linux, macOS",
    officialDocsUrl: "https://liballeg.org/a5docs/trunk/index.html",
    description: "Cross-platform C library mainly aimed at video game and multimedia programming.",
  },

  // 3. Graphics Programming
  {
    name: "OpenGL",
    slug: "c-eco-opengl",
    entityType: "API",
    ecosystemCategory: "Graphics Programming",
    platformSupport: "Windows, Linux, macOS (legacy)",
    officialDocsUrl: "https://www.khronos.org/opengl/wiki/",
    description: "Cross-language, cross-platform C API for rendering 2D and 3D vector graphics.",
  },
  {
    name: "Vulkan",
    slug: "c-eco-vulkan",
    entityType: "API",
    ecosystemCategory: "Graphics Programming",
    platformSupport: "Windows, Linux, Android, macOS (MoltenVK)",
    officialDocsUrl: "https://docs.vulkan.org/spec/latest/index.html",
    description: "Low-overhead, explicit C99 graphics and compute API for modern GPUs.",
  },

  // 4. Networking
  {
    name: "libcurl",
    slug: "c-eco-libcurl",
    entityType: "Library",
    ecosystemCategory: "Networking",
    platformSupport: "Cross-platform",
    officialDocsUrl: "https://curl.se/libcurl/c/",
    description: "Client-side URL transfer C library supporting HTTP, HTTPS, FTP, and more.",
  },
  {
    name: "libevent",
    slug: "c-eco-libevent",
    entityType: "Library",
    ecosystemCategory: "Networking",
    platformSupport: "Linux, BSD, macOS, Windows",
    officialDocsUrl: "https://libevent.org/",
    description: "Asynchronous event notification C library for scalable network servers.",
  },
  {
    name: "libuv",
    slug: "c-eco-libuv",
    entityType: "Library",
    ecosystemCategory: "Networking",
    platformSupport: "Linux, macOS, Windows",
    officialDocsUrl: "https://docs.libuv.org/en/v1.x/",
    description: "Multi-platform C library focusing on asynchronous I/O and event loops.",
  },
  {
    name: "Mongoose",
    slug: "c-eco-mongoose",
    entityType: "Library",
    ecosystemCategory: "Networking",
    platformSupport: "Cross-platform & Embedded",
    officialDocsUrl: "https://mongoose.ws/documentation/",
    description: "Embedded C networking library for HTTP, WebSocket, and MQTT servers/clients.",
  },

  // 5. Embedded Systems
  {
    name: "FreeRTOS",
    slug: "c-eco-freertos",
    entityType: "SDK",
    ecosystemCategory: "Embedded Systems",
    platformSupport: "ARM Cortex-M, RISC-V, ESP32, x86",
    officialDocsUrl: "https://www.freertos.org/Documentation/RTOS_book.html",
    description: "Real-time operating system kernel in C for microcontrollers and embedded devices.",
  },
  {
    name: "Zephyr",
    slug: "c-eco-zephyr",
    entityType: "SDK",
    ecosystemCategory: "Embedded Systems",
    platformSupport: "ARM, RISC-V, x86, Xtensa",
    officialDocsUrl: "https://docs.zephyrproject.org/latest/",
    description: "Scalable, open-source C RTOS for resource-constrained embedded systems.",
  },

  // 6. Operating System Development
  {
    name: "POSIX Threads (pthreads)",
    slug: "c-eco-pthreads",
    entityType: "API",
    ecosystemCategory: "Operating System Development",
    platformSupport: "Linux, macOS, BSD, POSIX systems",
    officialDocsUrl: "https://man7.org/linux/man-pages/man7/pthreads.7.html",
    description: "Standard C API for multithreading, mutexes, and condition variables on POSIX systems.",
  },

  // 7. Testing Frameworks
  {
    name: "Unity Test",
    slug: "c-eco-unity-test",
    entityType: "Testing Tool",
    ecosystemCategory: "Testing Frameworks",
    platformSupport: "Cross-platform & Embedded C",
    officialDocsUrl: "https://www.throwtheswitch.org/unity",
    description: "Lightweight unit testing harness written in C for host and embedded targets.",
  },
  {
    name: "CMock",
    slug: "c-eco-cmock",
    entityType: "Testing Tool",
    ecosystemCategory: "Testing Frameworks",
    platformSupport: "Cross-platform C",
    officialDocsUrl: "https://www.throwtheswitch.org/cmock",
    description: "Mocking and stubbing generator for C header interfaces, paired with Unity.",
  },
  {
    name: "CUnit",
    slug: "c-eco-cunit",
    entityType: "Testing Tool",
    ecosystemCategory: "Testing Frameworks",
    platformSupport: "Linux, macOS, Windows",
    officialDocsUrl: "https://cunit.sourceforge.net/doc/index.html",
    description: "Automated unit testing system for writing, administering, and running C tests.",
  },
  {
    name: "Check",
    slug: "c-eco-check",
    entityType: "Testing Tool",
    ecosystemCategory: "Testing Frameworks",
    platformSupport: "POSIX, Windows",
    officialDocsUrl: "https://libcheck.github.io/check/",
    description: "Unit testing framework for C that runs tests in isolated address spaces.",
  },

  // 8. Build Systems
  {
    name: "CMake",
    slug: "c-eco-cmake",
    entityType: "Build Tool",
    ecosystemCategory: "Build Systems",
    platformSupport: "Windows, Linux, macOS",
    officialDocsUrl: "https://cmake.org/documentation/",
    description: "Cross-platform build system generator for C and C++ projects.",
  },
  {
    name: "Meson",
    slug: "c-eco-meson",
    entityType: "Build Tool",
    ecosystemCategory: "Build Systems",
    platformSupport: "Windows, Linux, macOS",
    officialDocsUrl: "https://mesonbuild.com/Manual.html",
    description: "Fast, user-friendly build system widely used in C projects like GTK and Mesa.",
  },
  {
    name: "GNU Make",
    slug: "c-eco-gnu-make",
    entityType: "Build Tool",
    ecosystemCategory: "Build Systems",
    platformSupport: "Linux, macOS, Windows (MinGW)",
    officialDocsUrl: "https://www.gnu.org/software/make/manual/",
    description: "Classic dependency-driven build automation tool using Makefiles.",
  },

  // 9. Database Connectivity
  {
    name: "SQLite C API",
    slug: "c-eco-sqlite-c",
    entityType: "API",
    ecosystemCategory: "Database Connectivity",
    platformSupport: "Cross-platform",
    officialDocsUrl: "https://www.sqlite.org/cintro.html",
    description: "Embedded serverless SQL database engine written in C with a direct C API.",
  },
  {
    name: "PostgreSQL libpq",
    slug: "c-eco-libpq",
    entityType: "Library",
    ecosystemCategory: "Database Connectivity",
    platformSupport: "Linux, Windows, macOS",
    officialDocsUrl: "https://www.postgresql.org/docs/current/libpq.html",
    description: "Official C application programmer interface to PostgreSQL.",
  },
  {
    name: "MySQL C API",
    slug: "c-eco-mysql-c",
    entityType: "API",
    ecosystemCategory: "Database Connectivity",
    platformSupport: "Linux, Windows, macOS",
    officialDocsUrl: "https://dev.mysql.com/doc/c-api/8.0/en/",
    description: "Official C client library (libmysqlclient) for connecting C programs to MySQL.",
  },

  // 10. Multimedia Development
  {
    name: "FFmpeg Libraries",
    slug: "c-eco-ffmpeg",
    entityType: "Library",
    ecosystemCategory: "Multimedia Development",
    platformSupport: "Cross-platform",
    officialDocsUrl: "https://ffmpeg.org/documentation.html",
    description: "libavcodec, libavformat, and libavutil C libraries for audio/video decoding and streaming.",
  },
  {
    name: "PortAudio",
    slug: "c-eco-portaudio",
    entityType: "Library",
    ecosystemCategory: "Multimedia Development",
    platformSupport: "Windows, macOS, Linux",
    officialDocsUrl: "https://www.portaudio.com/docs/v19-doxydocs/",
    description: "Portable C library for real-time audio input and output.",
  },
  {
    name: "OpenAL",
    slug: "c-eco-openal",
    entityType: "API",
    ecosystemCategory: "Multimedia Development",
    platformSupport: "Cross-platform",
    officialDocsUrl: "https://www.openal.org/documentation/",
    description: "Cross-platform 3D positional audio C API for games and simulations.",
  },

  // 11. Compiler and Development Tools
  {
    name: "GCC",
    slug: "c-eco-gcc",
    entityType: "Compiler",
    ecosystemCategory: "Compiler and Development Tools",
    platformSupport: "Linux, Windows (MinGW), macOS",
    officialDocsUrl: "https://gcc.gnu.org/onlinedocs/",
    description: "GNU Compiler Collection — standard C compiler with -Wall, -Wextra, and -O2/-O3.",
  },
  {
    name: "Clang",
    slug: "c-eco-clang",
    entityType: "Compiler",
    ecosystemCategory: "Compiler and Development Tools",
    platformSupport: "Linux, macOS, Windows",
    officialDocsUrl: "https://clang.llvm.org/docs/",
    description: "LLVM-based C compiler known for fast compilation and clear diagnostics.",
  },
  {
    name: "GDB",
    slug: "c-eco-gdb",
    entityType: "Testing Tool",
    ecosystemCategory: "Compiler and Development Tools",
    platformSupport: "Linux, macOS, Windows",
    officialDocsUrl: "https://sourceware.org/gdb/current/onlinedocs/gdb/",
    description: "GNU Debugger for inspecting memory, call stacks, breakpoints, and segfaults in C.",
  },
  {
    name: "Valgrind",
    slug: "c-eco-valgrind",
    entityType: "Testing Tool",
    ecosystemCategory: "Compiler and Development Tools",
    platformSupport: "Linux, macOS (limited)",
    officialDocsUrl: "https://valgrind.org/docs/manual/manual.html",
    description: "Instrumentation framework for detecting memory leaks and invalid memory reads/writes in C.",
  },
  {
    name: "AddressSanitizer",
    slug: "c-eco-asan",
    entityType: "Testing Tool",
    ecosystemCategory: "Compiler and Development Tools",
    platformSupport: "Linux, macOS, Windows (GCC/Clang -fsanitize=address)",
    officialDocsUrl: "https://clang.llvm.org/docs/AddressSanitizer.html",
    description: "Fast compiler-instrumented memory error detector for buffer overflows and use-after-free bugs.",
  },
  {
    name: "Cppcheck",
    slug: "c-eco-cppcheck",
    entityType: "Testing Tool",
    ecosystemCategory: "Compiler and Development Tools",
    platformSupport: "Windows, Linux, macOS",
    officialDocsUrl: "https://cppcheck.sourceforge.io/manual.html",
    description: "Static analysis tool for detecting undefined behavior and bugs in C/C++ code.",
  },
];

const STARTER_CURRICULA = {
  "c-eco-gtk": [
    {
      sequence: 1,
      title: "Beginner: GTK4 Setup & First Window",
      description: "Install GTK4, compile with pkg-config, and create a working desktop window.",
      modules: [
        {
          sequence: 1,
          title: "Installation & First Application",
          difficulty: "Beginner",
          topics: [
            {
              title: "GTK4 Installation & First Window",
              slug: "gtk4-first-window",
              difficulty: "Beginner",
              estimatedMinutes: 35,
              theory:
                "GTK is a cross-platform C widget toolkit (not a framework) using GObject for signals and widgets. Compile with: gcc main.c -o app $(pkg-config --cflags --libs gtk4).",
              code: '#include <gtk/gtk.h>\n\nstatic void activate(GtkApplication *app, gpointer user_data) {\n  GtkWidget *window = gtk_application_window_new(app);\n  gtk_window_set_title(GTK_WINDOW(window), "SmartHire GTK4");\n  gtk_window_set_default_size(GTK_WINDOW(window), 400, 300);\n  gtk_window_present(GTK_WINDOW(window));\n}\n\nint main(int argc, char **argv) {\n  GtkApplication *app = gtk_application_new("ai.smarthire.gtk", G_APPLICATION_DEFAULT_FLAGS);\n  g_signal_connect(app, "activate", G_CALLBACK(activate), NULL);\n  int status = g_application_run(G_APPLICATION(app), argc, argv);\n  g_object_unref(app);\n  return status;\n}',
              dryRun:
                "1. gtk_application_new creates the app instance. 2. g_signal_connect binds 'activate' callback. 3. g_application_run starts the main event loop and opens the window.",
              commonMistakes: [
                "Forgetting `g_object_unref(app)` before returning from main().",
                "Missing `$(pkg-config --cflags --libs gtk4)` in gcc command.",
              ],
            },
          ],
        },
      ],
    },
    {
      sequence: 2,
      title: "Intermediate: Signals, Layouts & Projects",
      description: "Build interactive layouts with GtkBox, GtkGrid, and signal callbacks.",
      modules: [
        {
          sequence: 1,
          title: "Widgets, Signals & Practical Projects",
          difficulty: "Intermediate",
          topics: [
            {
              title: "Buttons, Signals & Calculator Project",
              slug: "gtk4-signals-calculator",
              difficulty: "Intermediate",
              estimatedMinutes: 50,
              theory:
                "GTK connects user events (clicks, keystrokes) to C callbacks via g_signal_connect. Beginner Project: Calculator. Intermediate Project: Text Editor. Advanced Project: File Manager.",
              code: 'GtkWidget *btn = gtk_button_new_with_label("Calculate");\ng_signal_connect(btn, "clicked", G_CALLBACK(on_calculate), entry_widget);',
              dryRun: "Clicking 'Calculate' emits 'clicked' signal -> invokes on_calculate(btn, entry_widget).",
              commonMistakes: ["Passing stack-allocated pointers to callbacks that outlive the function scope."],
            },
          ],
        },
      ],
    },
  ],

  "c-eco-raylib": [
    {
      sequence: 1,
      title: "Beginner: raylib Setup & Game Loop",
      description: "Initialize a window, run a 60 FPS game loop, and draw 2D shapes.",
      modules: [
        {
          sequence: 1,
          title: "Window, Game Loop & 2D Drawing",
          difficulty: "Beginner",
          topics: [
            {
              title: "raylib Game Loop & Moving Ball",
              slug: "raylib-moving-ball",
              difficulty: "Beginner",
              estimatedMinutes: 35,
              theory:
                "raylib is a C99 game programming library. Compile on Linux with: gcc game.c -lraylib -lm -lpthread -ldl -lrt -lX11. Every raylib program follows InitWindow -> while(!WindowShouldClose()) { Update -> BeginDrawing/EndDrawing } -> CloseWindow.",
              code: '#include "raylib.h"\n\nint main(void) {\n  InitWindow(800, 450, "SmartHire raylib");\n  SetTargetFPS(60);\n  int x = 100;\n  while (!WindowShouldClose()) {\n    if (IsKeyDown(KEY_RIGHT)) x += 4;\n    BeginDrawing();\n    ClearBackground(RAYWHITE);\n    DrawCircle(x, 225, 25, MAROON);\n    EndDrawing();\n  }\n  CloseWindow();\n  return 0;\n}',
              dryRun:
                "Each frame (1/60s): check KEY_RIGHT -> update x -> clear frame -> draw circle -> swap buffers.",
              commonMistakes: [
                "Calling DrawCircle() outside BeginDrawing() / EndDrawing().",
                "Forgetting SetTargetFPS(60), causing uncapped CPU usage.",
              ],
            },
          ],
        },
      ],
    },
    {
      sequence: 2,
      title: "Intermediate & Advanced: Collision & Projects",
      description: "Build Snake Game (Intermediate) and 2D Platformer (Advanced).",
      modules: [
        {
          sequence: 1,
          title: "2D Collision & Game State",
          difficulty: "Intermediate",
          topics: [
            {
              title: "AABB Collision & Snake Game Architecture",
              slug: "raylib-snake-collision",
              difficulty: "Intermediate",
              estimatedMinutes: 55,
              theory:
                "Use CheckCollisionRecs() or CheckCollisionCircles() for 2D hit detection and manage game screens with an enum (MENU, PLAYING, GAME_OVER).",
              code: "if (CheckCollisionCircles(ballPos, 20, targetPos, 15)) { score += 10; }",
              dryRun: "Compare Euclidean distance between centers against sum of radii.",
              commonMistakes: ["Mutating entity arrays while iterating over them without swap-remove."],
            },
          ],
        },
      ],
    },
  ],
};

const seededLanguages = new Set();

async function seedInventoryItems(items, curriculaMap, defaultLangLabel) {
  for (const item of items) {
    let subject = await Subject.findOne({ slug: item.slug, isDeleted: false });
    if (!subject) {
      subject = await Subject.create({
        name: item.name,
        slug: item.slug,
        category: "Ecosystem",
        entityType: item.entityType,
        parentLanguageSlug: item.parentLanguageSlug || "c",
        ecosystemCategory: item.ecosystemCategory,
        platformSupport: item.platformSupport,
        officialDocsUrl: item.officialDocsUrl,
        description: item.description,
        primaryLanguage: item.primaryLanguage || defaultLangLabel,
        status: "Published",
        currentVersion: 1,
      });
    } else if (
      subject.ecosystemCategory !== item.ecosystemCategory ||
      subject.entityType !== item.entityType ||
      subject.name !== item.name
    ) {
      subject.name = item.name;
      subject.entityType = item.entityType;
      subject.ecosystemCategory = item.ecosystemCategory;
      subject.platformSupport = item.platformSupport;
      subject.officialDocsUrl = item.officialDocsUrl;
      subject.description = item.description;
      await subject.save();
    }

    const phases = curriculaMap[item.slug];
    if (phases) {
      const existingPhases = await CurriculumPhase.countDocuments({
        subjectId: subject._id,
        isDeleted: false,
      });
      if (existingPhases === 0) {
        for (const pData of phases) {
          const pDoc = await CurriculumPhase.create({
            subjectId: subject._id,
            title: pData.title,
            description: pData.description || "",
            sequence: pData.sequence,
            status: "Published",
          });

          for (const mData of pData.modules) {
            const mDoc = await CurriculumModule.create({
              subjectId: subject._id,
              phaseId: pDoc._id,
              title: mData.title,
              sequence: mData.sequence,
              status: "Published",
            });

            for (let idx = 0; idx < mData.topics.length; idx += 1) {
              const tData = mData.topics[idx];
              const tDoc = await CurriculumTopic.create({
                subjectId: subject._id,
                phaseId: pDoc._id,
                moduleId: mDoc._id,
                title: tData.title,
                slug: tData.slug,
                description: tData.theory,
                sequence: idx + 1,
                difficulty: tData.difficulty,
                estimatedMinutes: tData.estimatedMinutes,
                status: "Published",
              });

              await Lesson.create({
                subjectId: subject._id,
                topicId: tDoc._id,
                title: tData.title,
                shortDescription: item.description,
                detailedTheory: tData.theory,
                dryRun: tData.dryRun,
                commonMistakes: tData.commonMistakes,
                codeExamples: [
                  {
                    language: item.primaryLanguage || defaultLangLabel,
                    title: `${item.name} Example`,
                    code: tData.code,
                  },
                ],
                difficulty: tData.difficulty,
                estimatedMinutes: tData.estimatedMinutes,
                sequence: 1,
                status: "Published",
              });

              await LearningResource.create({
                subjectId: subject._id,
                topicId: tDoc._id,
                title: `${item.name} Official Documentation`,
                url: item.officialDocsUrl,
                platform: "Official Docs",
                resourceType: "Official Documentation",
                language: item.primaryLanguage || defaultLangLabel,
                verificationStatus: "Verified",
                lastVerifiedAt: new Date(),
                status: "Published",
              });
            }
          }
        }
      }
    }
  }
}

export async function ensureCEcosystemSeeded() {
  if (seededLanguages.has("c")) return;
  await seedInventoryItems(
    C_ECOSYSTEM_INVENTORY.map((x) => ({ ...x, parentLanguageSlug: "c", primaryLanguage: "C" })),
    STARTER_CURRICULA,
    "C"
  );
  seededLanguages.add("c");
}

export async function ensureEcosystemSeededForLanguage(languageSlug) {
  const slugLower = String(languageSlug).toLowerCase();
  if (slugLower === "c") {
    await ensureCEcosystemSeeded();
    return;
  }
  if (seededLanguages.has(slugLower)) return;

  const items = MULTI_ECOSYSTEM_INVENTORY.filter((x) => x.parentLanguageSlug === slugLower);
  if (items.length > 0) {
    await seedInventoryItems(items, PRIORITY_CURRICULA, items[0].primaryLanguage);
  }
  seededLanguages.add(slugLower);
}

export async function listEcosystemForLanguage(languageSlug = "c", { category = "", q = "" } = {}) {
  const slugLower = String(languageSlug).toLowerCase();
  await ensureEcosystemSeededForLanguage(slugLower);

  const filter = {
    parentLanguageSlug: slugLower,
    category: "Ecosystem",
    status: "Published",
    isDeleted: false,
  };
  if (category) filter.ecosystemCategory = category;
  if (q && String(q).trim()) {
    const regex = new RegExp(String(q).trim(), "i");
    filter.$or = [{ name: regex }, { description: regex }, { ecosystemCategory: regex }];
  }

  const technologies = await Subject.find(filter)
    .sort({ ecosystemCategory: 1, name: 1 })
    .lean();

  const categories =
    slugLower === "c"
      ? C_ECOSYSTEM_CATEGORIES
      : MULTI_ECOSYSTEM_CATEGORIES[slugLower] || [];

  return {
    languageSlug: slugLower,
    categories,
    technologies,
    total: technologies.length,
  };
}
