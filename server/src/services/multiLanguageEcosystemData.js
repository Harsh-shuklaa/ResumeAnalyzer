import {
  JAVA_ECOSYSTEM_CATEGORIES,
  JAVA_ECOSYSTEM_INVENTORY,
  JAVA_PRIORITY_CURRICULA,
} from "./javaEcosystemData.js";

const item = (
  parentLanguageSlug,
  ecosystemCategory,
  name,
  slug,
  entityType,
  platformSupport,
  officialDocsUrl,
  description
) => ({
  parentLanguageSlug,
  ecosystemCategory,
  name,
  slug,
  entityType,
  platformSupport,
  officialDocsUrl,
  description,
  primaryLanguage:
    parentLanguageSlug === "java"
      ? "Java"
      : parentLanguageSlug === "cpp"
      ? "C++"
      : parentLanguageSlug === "javascript"
      ? "JavaScript"
      : "Python",
});

export const MULTI_ECOSYSTEM_CATEGORIES = {
  java: JAVA_ECOSYSTEM_CATEGORIES,
  cpp: [
    "Application and GUI Development",
    "Game Development",
    "Graphics and Rendering",
    "Networking",
    "Testing",
    "Build Systems",
    "Data and Utility Libraries",
    "Database",
    "Performance and Debugging",
  ],
  javascript: [
    "Frontend Frameworks and Libraries",
    "Meta Frameworks",
    "Backend Frameworks",
    "Runtime Environments",
    "State Management",
    "Styling and UI",
    "Testing",
    "Build Tools",
    "API and Data Fetching",
    "Animation and Visualization",
    "Database and ORM",
  ],
  python: [
    "Web Development",
    "Data Science",
    "Machine Learning",
    "Deep Learning",
    "AI and NLP",
    "Computer Vision",
    "Automation and Web Scraping",
    "GUI Development",
    "Testing",
    "Database and ORM",
    "Async and Networking",
    "Development and Dependency Tools",
  ],
};

export const MULTI_ECOSYSTEM_INVENTORY = [
  ...JAVA_ECOSYSTEM_INVENTORY,

  // ================= C++ =================
  item("cpp", "Application and GUI Development", "Qt", "cpp-eco-qt", "Framework", "Windows, Linux, macOS, Embedded", "https://doc.qt.io/", "Comprehensive C++ application framework for cross-platform GUIs, networking, and IPC."),
  item("cpp", "Application and GUI Development", "wxWidgets", "cpp-eco-wxwidgets", "UI Toolkit", "Windows, Linux, macOS", "https://docs.wxwidgets.org/", "Cross-platform C++ GUI library rendering native OS controls."),
  item("cpp", "Application and GUI Development", "Dear ImGui", "cpp-eco-imgui", "Library", "Cross-platform (GPU Backends)", "https://github.com/ocornut/imgui/wiki", "Bloat-free immediate mode GUI library for C++ tools and game engines."),
  item("cpp", "Application and GUI Development", "JUCE", "cpp-eco-juce", "Framework", "Windows, macOS, Linux, Mobile", "https://docs.juce.com/", "C++ application framework specialized for cross-platform audio plugins and GUIs."),

  item("cpp", "Game Development", "Unreal Engine C++", "cpp-eco-unreal", "SDK", "Windows, Linux, macOS, Consoles", "https://dev.epicgames.com/documentation/en-us/unreal-engine/programming-with-cplusplus-in-unreal-engine", "AAA game engine programming in C++ with UObject reflection and gameplay framework."),
  item("cpp", "Game Development", "SDL", "cpp-eco-sdl", "Library", "Windows, Linux, macOS, Mobile", "https://wiki.libsdl.org/SDL2/FrontPage", "Cross-platform multimedia and input library widely used in C++ games."),
  item("cpp", "Game Development", "SFML", "cpp-eco-sfml", "Library", "Windows, Linux, macOS", "https://www.sfml-dev.org/documentation/", "Simple and Fast Multimedia Library with an object-oriented C++ API."),
  item("cpp", "Game Development", "raylib", "cpp-eco-raylib", "Library", "Windows, Linux, macOS, Web", "https://www.raylib.com/cheatsheet/cheatsheet.html", "C99 videogame library with clean C++ compatibility for rapid 2D/3D prototyping."),
  item("cpp", "Game Development", "Cocos2d-x", "cpp-eco-cocos2dx", "Framework", "Mobile & Desktop (Mature/Legacy)", "https://docs.cocos.com/cocos2d-x/manual/en/", "Open-source C++ 2D game framework (note: Cocos Creator is recommended for new projects)."),

  item("cpp", "Graphics and Rendering", "OpenGL", "cpp-eco-opengl", "API", "Windows, Linux, macOS (legacy)", "https://www.khronos.org/opengl/wiki/", "Hardware-accelerated 2D/3D graphics API accessed from C++."),
  item("cpp", "Graphics and Rendering", "Vulkan", "cpp-eco-vulkan", "API", "Windows, Linux, Android", "https://docs.vulkan.org/spec/latest/index.html", "Explicit low-overhead GPU graphics and compute API with official Vulkan-Hpp C++ bindings."),
  item("cpp", "Graphics and Rendering", "DirectX", "cpp-eco-directx", "API", "Windows & Xbox", "https://learn.microsoft.com/en-us/windows/win32/directx", "Microsoft Direct3D 11/12 C++ graphics APIs for Windows and Xbox."),
  item("cpp", "Graphics and Rendering", "GLFW", "cpp-eco-glfw", "Library", "Windows, Linux, macOS", "https://www.glfw.org/documentation.html", "Lightweight library for creating OpenGL/Vulkan windows and handling input."),
  item("cpp", "Graphics and Rendering", "bgfx", "cpp-eco-bgfx", "Library", "Cross-platform", "https://bkaradzic.github.io/bgfx/", "Cross-platform rendering library abstracting Direct3D, Metal, OpenGL, and Vulkan."),

  item("cpp", "Networking", "Boost.Asio", "cpp-eco-boost-asio", "Library", "Cross-platform", "https://www.boost.org/doc/libs/release/doc/html/boost_asio.html", "Proactor-based asynchronous networking and low-level I/O C++ library."),
  item("cpp", "Networking", "POCO Libraries", "cpp-eco-poco", "Library", "Cross-platform", "https://docs.pocoproject.org/current/", "C++ class libraries for network-centric, portable applications."),
  item("cpp", "Networking", "gRPC C++", "cpp-eco-grpc-cpp", "Framework", "Linux, Windows, macOS", "https://grpc.io/docs/languages/cpp/", "High-performance RPC framework using Protocol Buffers and HTTP/2 in C++."),

  item("cpp", "Testing", "GoogleTest", "cpp-eco-googletest", "Testing Framework", "Cross-platform", "https://google.github.io/googletest/", "Industry-standard C++ unit testing and mocking (gMock) framework."),
  item("cpp", "Testing", "Catch2", "cpp-eco-catch2", "Testing Framework", "Cross-platform", "https://github.com/catchorg/Catch2/blob/devel/docs/Readme.md", "Modern, BDD-friendly C++ unit testing framework."),
  item("cpp", "Testing", "doctest", "cpp-eco-doctest", "Testing Framework", "Cross-platform", "https://github.com/doctest/doctest/blob/master/doc/markdown/readme.md", "Fastest compile-time single-header C++ testing framework."),
  item("cpp", "Testing", "CppUnit", "cpp-eco-cppunit", "Testing Framework", "Cross-platform (Legacy)", "https://freedesktop.org/wiki/Software/cppunit/", "xUnit port to C++; largely superseded by GoogleTest and Catch2."),

  item("cpp", "Build Systems", "CMake", "cpp-eco-cmake", "Build Tool", "Cross-platform", "https://cmake.org/documentation/", "De facto standard cross-platform C++ build system generator."),
  item("cpp", "Build Systems", "Meson", "cpp-eco-meson", "Build Tool", "Cross-platform", "https://mesonbuild.com/Manual.html", "Fast, ergonomic Python-like build system for C and C++."),
  item("cpp", "Build Systems", "Ninja", "cpp-eco-ninja", "Build Tool", "Cross-platform", "https://ninja-build.org/manual.html", "Small, speed-focused build runner often paired as a backend for CMake/Meson."),
  item("cpp", "Build Systems", "GNU Make", "cpp-eco-gnu-make", "Build Tool", "Linux, macOS, MinGW", "https://www.gnu.org/software/make/manual/", "Classic target-dependency build automation tool."),

  item("cpp", "Data and Utility Libraries", "Boost", "cpp-eco-boost", "Library", "Cross-platform", "https://www.boost.org/doc/", "Peer-reviewed portable C++ libraries covering smart pointers, regex, graph, and filesystem."),
  item("cpp", "Data and Utility Libraries", "Abseil", "cpp-eco-abseil", "Library", "Cross-platform", "https://abseil.io/docs/cpp/", "Google's open-source C++ utility libraries (flat_hash_map, Status, flags)."),
  item("cpp", "Data and Utility Libraries", "fmt", "cpp-eco-fmt", "Library", "Cross-platform", "https://fmt.dev/latest/index.html", "Fast, type-safe string formatting library that inspired C++20 std::format."),
  item("cpp", "Data and Utility Libraries", "Eigen", "cpp-eco-eigen", "Library", "Cross-platform (Header-only)", "https://eigen.tuxfamily.org/dox/", "High-performance C++ template library for linear algebra, matrices, and vectors."),
  item("cpp", "Data and Utility Libraries", "nlohmann/json", "cpp-eco-nlohmann-json", "Library", "Cross-platform (Header-only)", "https://json.nlohmann.me/", "Intuitive modern C++ JSON parsing and serialization library."),

  item("cpp", "Database", "SQLite C++ Interfaces", "cpp-eco-sqlite-cpp", "Library", "Cross-platform", "https://www.sqlite.org/cintro.html", "Using SQLite3 C API or RAII C++ wrappers (like SQLiteCpp) in C++ applications."),
  item("cpp", "Database", "SOCI", "cpp-eco-soci", "Library", "Cross-platform", "https://soci.sourceforge.net/doc/master/", "Database access library for C++ providing an STL-like SQL interface."),
  item("cpp", "Database", "ODB", "cpp-eco-odb", "ORM", "Cross-platform", "https://www.codesynthesis.com/products/odb/doc/manual.xhtml", "Compiler-based Object-Relational Mapping system for C++."),

  item("cpp", "Performance and Debugging", "Valgrind", "cpp-eco-valgrind", "Testing Tool", "Linux", "https://valgrind.org/docs/manual/manual.html", "Memory error, leak detection, and cache profiling tool."),
  item("cpp", "Performance and Debugging", "Google Benchmark", "cpp-eco-gbenchmark", "Testing Tool", "Cross-platform", "https://github.com/google/benchmark", "Microbenchmarking library for measuring C++ function latency and throughput."),
  item("cpp", "Performance and Debugging", "AddressSanitizer", "cpp-eco-asan", "Compiler Tool", "Linux, macOS, Windows", "https://clang.llvm.org/docs/AddressSanitizer.html", "Fast memory bug detector enabled via -fsanitize=address."),
  item("cpp", "Performance and Debugging", "Clang-Tidy", "cpp-eco-clang-tidy", "Compiler Tool", "Cross-platform", "https://clang.llvm.org/extra/clang-tidy/", "Clang-based C++ linter and static analyzer for modernizing and catching bugs."),
  item("cpp", "Performance and Debugging", "GDB", "cpp-eco-gdb", "Development Tool", "Linux, macOS, Windows", "https://sourceware.org/gdb/current/onlinedocs/gdb/", "GNU Debugger for C++ call stacks, watchpoints, and core dumps."),

  // ================= JAVASCRIPT =================
  item("javascript", "Frontend Frameworks and Libraries", "React", "js-eco-react", "Library", "Web & Native", "https://react.dev/learn", "Declarative component-based UI library using virtual DOM and hooks."),
  item("javascript", "Frontend Frameworks and Libraries", "Angular", "js-eco-angular", "Framework", "Web", "https://angular.dev/overview", "Full-featured TypeScript-first web application framework by Google."),
  item("javascript", "Frontend Frameworks and Libraries", "Vue.js", "js-eco-vue", "Framework", "Web", "https://vuejs.org/guide/introduction.html", "Approachable progressive UI framework with reactive Composition API."),
  item("javascript", "Frontend Frameworks and Libraries", "Svelte", "js-eco-svelte", "Framework", "Web", "https://svelte.dev/docs", "Compiler-first UI framework producing minimal vanilla JS without virtual DOM overhead."),
  item("javascript", "Frontend Frameworks and Libraries", "SolidJS", "js-eco-solidjs", "Library", "Web", "https://docs.solidjs.com/", "Fine-grained reactive UI library using signals without virtual DOM diffing."),
  item("javascript", "Frontend Frameworks and Libraries", "Preact", "js-eco-preact", "Library", "Web", "https://preactjs.com/guide/v10/getting-started", "Fast 3kB alternative to React with the same modern API."),

  item("javascript", "Meta Frameworks", "Next.js", "js-eco-nextjs", "Framework", "Node.js / Edge", "https://nextjs.org/docs", "Full-stack React framework with SSR, Server Components, App Router, and API routes."),
  item("javascript", "Meta Frameworks", "Nuxt", "js-eco-nuxt", "Framework", "Node.js / Edge", "https://nuxt.com/docs", "Full-stack Vue framework for SSR, file-based routing, and Nitro server engine."),
  item("javascript", "Meta Frameworks", "SvelteKit", "js-eco-sveltekit", "Framework", "Node.js / Edge", "https://svelte.dev/docs/kit/introduction", "Official full-stack application framework for Svelte."),
  item("javascript", "Meta Frameworks", "Remix / React Router Framework", "js-eco-remix", "Framework", "Node.js / Edge", "https://reactrouter.com/home", "Web-standards React framework focused on nested routes, loaders, and actions."),
  item("javascript", "Meta Frameworks", "Astro", "js-eco-astro", "Framework", "Node.js / Static", "https://docs.astro.build/en/getting-started/", "Content-focused web framework using Islands Architecture for zero-JS by default."),

  item("javascript", "Backend Frameworks", "Express.js", "js-eco-express", "Framework", "Node.js", "https://expressjs.com/", "Minimalist, unopinionated Node.js web framework for REST APIs and middleware."),
  item("javascript", "Backend Frameworks", "NestJS", "js-eco-nestjs", "Framework", "Node.js", "https://docs.nestjs.com/", "Modular, TypeScript-first enterprise Node.js framework with DI and decorators."),
  item("javascript", "Backend Frameworks", "Fastify", "js-eco-fastify", "Framework", "Node.js", "https://fastify.dev/docs/latest/", "High-throughput, low-overhead Node.js web framework with JSON schema validation."),
  item("javascript", "Backend Frameworks", "Koa", "js-eco-koa", "Framework", "Node.js", "https://koajs.com/", "Lightweight async/await middleware framework by the creators of Express."),
  item("javascript", "Backend Frameworks", "Hono", "js-eco-hono", "Framework", "Edge / Node / Deno / Bun", "https://hono.dev/docs/", "Ultrafast Web Standards-based routing framework for Edge runtimes and Node.js."),
  item("javascript", "Backend Frameworks", "AdonisJS", "js-eco-adonisjs", "Framework", "Node.js", "https://docs.adonisjs.com/", "Batteries-included TypeScript MVC framework for Node.js."),

  item("javascript", "Runtime Environments", "Node.js", "js-eco-nodejs", "Runtime", "Windows, Linux, macOS", "https://nodejs.org/docs/latest/api/", "V8 + libuv JavaScript server runtime powering backend services and tooling."),
  item("javascript", "Runtime Environments", "Deno", "js-eco-deno", "Runtime", "Windows, Linux, macOS", "https://docs.deno.com/", "Secure-by-default TypeScript/JavaScript runtime with built-in toolchain."),
  item("javascript", "Runtime Environments", "Bun", "js-eco-bun", "Runtime", "macOS, Linux, Windows", "https://bun.sh/docs", "Fast all-in-one JavaScript runtime, bundler, test runner, and package manager."),

  item("javascript", "State Management", "Redux Toolkit", "js-eco-redux-toolkit", "Library", "Web / React", "https://redux-toolkit.js.org/", "Official recommended toolset for predictable global state in React apps."),
  item("javascript", "State Management", "Zustand", "js-eco-zustand", "Library", "Web / React", "https://zustand.docs.pmnd.rs/", "Small, fast, hook-based state management library without boilerplate."),
  item("javascript", "State Management", "MobX", "js-eco-mobx", "Library", "Web", "https://mobx.js.org/README.html", "Observable-based transparent functional reactive state management."),
  item("javascript", "State Management", "Jotai", "js-eco-jotai", "Library", "Web / React", "https://jotai.org/docs/introduction", "Primitive, atomic bottom-up state management for React."),
  item("javascript", "State Management", "Pinia", "js-eco-pinia", "Library", "Web / Vue", "https://pinia.vuejs.org/", "Official intuitive, type-safe store library for Vue.js."),

  item("javascript", "Styling and UI", "Tailwind CSS", "js-eco-tailwind", "Framework", "Web", "https://tailwindcss.com/docs", "Utility-first CSS framework for rapidly building custom designs."),
  item("javascript", "Styling and UI", "Bootstrap", "js-eco-bootstrap", "UI Toolkit", "Web", "https://getbootstrap.com/docs/", "Responsive grid and prebuilt component CSS/JS toolkit."),
  item("javascript", "Styling and UI", "Material UI", "js-eco-mui", "UI Toolkit", "Web / React", "https://mui.com/material-ui/getting-started/", "Comprehensive React component library implementing Material Design."),
  item("javascript", "Styling and UI", "Ant Design", "js-eco-antd", "UI Toolkit", "Web / React", "https://ant.design/docs/react/introduce", "Enterprise-class React UI design system and component library."),
  item("javascript", "Styling and UI", "Chakra UI", "js-eco-chakra", "UI Toolkit", "Web / React", "https://chakra-ui.com/docs/get-started/installation", "Accessible, composable React component library with style props."),

  item("javascript", "Testing", "Jest", "js-eco-jest", "Testing Framework", "Node.js", "https://jestjs.io/docs/getting-started", "Zero-config JavaScript testing framework with mocking and snapshots."),
  item("javascript", "Testing", "Vitest", "js-eco-vitest", "Testing Framework", "Vite / Node.js", "https://vitest.dev/guide/", "Blazing-fast Vite-native unit testing framework with Jest-compatible API."),
  item("javascript", "Testing", "Mocha", "js-eco-mocha", "Testing Framework", "Node.js & Browser", "https://mochajs.org/", "Flexible asynchronous JavaScript test runner."),
  item("javascript", "Testing", "Playwright", "js-eco-playwright-js", "Testing Framework", "Chromium, Firefox, WebKit", "https://playwright.dev/docs/intro", "Reliable cross-browser end-to-end testing framework by Microsoft."),
  item("javascript", "Testing", "Cypress", "js-eco-cypress", "Testing Framework", "Browsers", "https://docs.cypress.io/", "Developer-friendly end-to-end and component testing in real browsers."),
  item("javascript", "Testing", "Testing Library", "js-eco-testing-library", "Library", "DOM / React / Vue", "https://testing-library.com/docs/", "User-centric DOM testing utilities encouraging accessible queries."),

  item("javascript", "Build Tools", "Vite", "js-eco-vite", "Build Tool", "Node.js", "https://vite.dev/guide/", "Next-generation frontend build tool with instant ESM dev server and Rollup bundling."),
  item("javascript", "Build Tools", "Webpack", "js-eco-webpack", "Build Tool", "Node.js", "https://webpack.js.org/concepts/", "Configurable module bundler with rich loader and plugin ecosystem."),
  item("javascript", "Build Tools", "Rollup", "js-eco-rollup", "Build Tool", "Node.js", "https://rollupjs.org/guide/en/", "ES module bundler ideal for libraries and tree-shaken bundles."),
  item("javascript", "Build Tools", "esbuild", "js-eco-esbuild", "Build Tool", "Cross-platform", "https://esbuild.github.io/", "Extremely fast Go-based JavaScript/TypeScript bundler and minifier."),
  item("javascript", "Build Tools", "Turbopack", "js-eco-turbopack", "Build Tool", "Node.js / Next.js", "https://nextjs.org/docs/app/api-reference/turbopack", "Rust-powered incremental bundler built for Next.js."),

  item("javascript", "API and Data Fetching", "Axios", "js-eco-axios", "Library", "Browser & Node.js", "https://axios-http.com/docs/intro", "Promise-based HTTP client with interceptors and automatic JSON transforms."),
  item("javascript", "API and Data Fetching", "TanStack Query", "js-eco-tanstack-query", "Library", "React / Vue / Solid", "https://tanstack.com/query/latest/docs/framework/react/overview", "Server-state management for caching, background refetching, and mutations."),
  item("javascript", "API and Data Fetching", "Apollo Client", "js-eco-apollo", "Library", "Web / React", "https://www.apollographql.com/docs/react/", "Comprehensive GraphQL client with normalized caching."),
  item("javascript", "API and Data Fetching", "Socket.IO", "js-eco-socketio", "Library", "Node.js & Browser", "https://socket.io/docs/v4/", "Bidirectional, low-latency event-based real-time communication library."),
  item("javascript", "API and Data Fetching", "tRPC", "js-eco-trpc", "Library", "TypeScript Full-Stack", "https://trpc.io/docs", "End-to-end type-safe APIs without schemas or code generation."),

  item("javascript", "Animation and Visualization", "Framer Motion", "js-eco-framer-motion", "Library", "React", "https://motion.dev/docs/react-quick-start", "Production-ready declarative animation library for React."),
  item("javascript", "Animation and Visualization", "GSAP", "js-eco-gsap", "Library", "Web", "https://gsap.com/docs/v3/", "High-performance timeline-based animation library for any DOM/SVG/Canvas."),
  item("javascript", "Animation and Visualization", "Three.js", "js-eco-threejs", "Library", "WebGL / WebGPU", "https://threejs.org/docs/", "Cross-browser 3D graphics library built over WebGL."),
  item("javascript", "Animation and Visualization", "D3.js", "js-eco-d3", "Library", "Web (SVG/Canvas)", "https://d3js.org/getting-started", "Data-Driven Documents library for bespoke interactive data visualizations."),

  item("javascript", "Database and ORM", "Prisma", "js-eco-prisma", "ORM", "Node.js / TypeScript", "https://www.prisma.io/docs", "Type-safe ORM with declarative schema, migrations, and generated client."),
  item("javascript", "Database and ORM", "Drizzle ORM", "js-eco-drizzle", "ORM", "Node / Edge / Bun", "https://orm.drizzle.team/docs/overview", "Lightweight, SQL-like headless TypeScript ORM with zero dependencies."),
  item("javascript", "Database and ORM", "Sequelize", "js-eco-sequelize", "ORM", "Node.js", "https://sequelize.org/docs/v6/", "Promise-based Node.js ORM for Postgres, MySQL, MariaDB, and SQLite."),
  item("javascript", "Database and ORM", "Mongoose", "js-eco-mongoose", "ORM", "Node.js", "https://mongoosejs.com/docs/guide.html", "Schema-based MongoDB Object Data Modeling (ODM) library for Node.js."),
  item("javascript", "Database and ORM", "TypeORM", "js-eco-typeorm", "ORM", "Node.js / TypeScript", "https://typeorm.io/", "Decorator-driven Data Mapper and Active Record ORM for TypeScript."),

  // ================= PYTHON =================
  item("python", "Web Development", "Django", "py-eco-django", "Framework", "Cross-platform", "https://docs.djangoproject.com/en/stable/", "Batteries-included Python web framework with ORM, admin, auth, and security."),
  item("python", "Web Development", "Flask", "py-eco-flask", "Framework", "Cross-platform", "https://flask.palletsprojects.com/en/stable/", "Lightweight, extensible WSGI micro web framework."),
  item("python", "Web Development", "FastAPI", "py-eco-fastapi", "Framework", "Cross-platform", "https://fastapi.tiangolo.com/", "High-performance async ASGI web framework using Python type hints and Pydantic."),
  item("python", "Web Development", "Pyramid", "py-eco-pyramid", "Framework", "Cross-platform", "https://docs.pylonsproject.org/projects/pyramid/en/latest/", "Flexible Python web framework scaling from single-file apps to large systems."),
  item("python", "Web Development", "Tornado", "py-eco-tornado", "Framework", "Cross-platform", "https://www.tornadoweb.org/en/stable/", "Scalable non-blocking web framework and async networking library."),
  item("python", "Web Development", "Sanic", "py-eco-sanic", "Framework", "Linux, macOS, Windows", "https://sanic.dev/en/", "Async-native Python web server and framework built for speed."),

  item("python", "Data Science", "NumPy", "py-eco-numpy", "Library", "Cross-platform", "https://numpy.org/doc/stable/", "Fundamental package for N-dimensional arrays and vectorized numerical computing."),
  item("python", "Data Science", "Pandas", "py-eco-pandas", "Library", "Cross-platform", "https://pandas.pydata.org/docs/", "DataFrame and Series library for tabular data manipulation and analysis."),
  item("python", "Data Science", "Polars", "py-eco-polars", "Library", "Cross-platform", "https://docs.pola.rs/", "Blazing-fast multi-threaded DataFrame library powered by Rust and Apache Arrow."),
  item("python", "Data Science", "SciPy", "py-eco-scipy", "Library", "Cross-platform", "https://docs.scipy.org/doc/scipy/", "Scientific computing library for optimization, integration, FFT, and statistics."),
  item("python", "Data Science", "Matplotlib", "py-eco-matplotlib", "Library", "Cross-platform", "https://matplotlib.org/stable/users/index.html", "Foundational plotting library for static, animated, and interactive charts."),
  item("python", "Data Science", "Seaborn", "py-eco-seaborn", "Library", "Cross-platform", "https://seaborn.pydata.org/", "Statistical data visualization library built on top of Matplotlib."),
  item("python", "Data Science", "Plotly", "py-eco-plotly", "Library", "Cross-platform", "https://plotly.com/python/", "Interactive browser-based graphing library for dashboards and notebooks."),

  item("python", "Machine Learning", "Scikit-learn", "py-eco-sklearn", "Library", "Cross-platform", "https://scikit-learn.org/stable/user_guide.html", "Standard classical ML library for classification, regression, clustering, and pipelines."),
  item("python", "Machine Learning", "XGBoost", "py-eco-xgboost", "Library", "Cross-platform (CPU/GPU)", "https://xgboost.readthedocs.io/en/stable/", "Optimized distributed gradient boosting library for tabular ML."),
  item("python", "Machine Learning", "LightGBM", "py-eco-lightgbm", "Library", "Cross-platform", "https://lightgbm.readthedocs.io/en/stable/", "Fast histogram-based gradient boosting framework by Microsoft."),
  item("python", "Machine Learning", "CatBoost", "py-eco-catboost", "Library", "Cross-platform", "https://catboost.ai/en/docs/", "Gradient boosting library with native handling of categorical features."),

  item("python", "Deep Learning", "PyTorch", "py-eco-pytorch", "Framework", "Linux, macOS, Windows (CUDA/MPS)", "https://pytorch.org/docs/stable/index.html", "Dynamic computation graph deep learning framework widely used in research & prod."),
  item("python", "Deep Learning", "TensorFlow", "py-eco-tensorflow", "Framework", "Cross-platform", "https://www.tensorflow.org/api_docs", "End-to-end machine learning and neural network platform by Google."),
  item("python", "Deep Learning", "Keras", "py-eco-keras", "API", "Cross-platform (TF/JAX/PyTorch)", "https://keras.io/guides/", "High-level multi-backend deep learning API focused on fast experimentation."),
  item("python", "Deep Learning", "JAX", "py-eco-jax", "Library", "Linux, macOS (CPU/GPU/TPU)", "https://jax.readthedocs.io/en/latest/", "Composable NumPy-like transformations (grad, jit, vmap, pmap) for ML research."),

  item("python", "AI and NLP", "Hugging Face Transformers", "py-eco-transformers", "Library", "Cross-platform", "https://huggingface.co/docs/transformers/index", "State-of-the-art pretrained transformer models for NLP, vision, and audio."),
  item("python", "AI and NLP", "spaCy", "py-eco-spacy", "Library", "Cross-platform", "https://spacy.io/usage", "Industrial-strength NLP library for tokenization, NER, and dependency parsing."),
  item("python", "AI and NLP", "NLTK", "py-eco-nltk", "Library", "Cross-platform", "https://www.nltk.org/", "Classic Natural Language Toolkit for teaching, corpora, and text processing."),
  item("python", "AI and NLP", "LangChain", "py-eco-langchain", "Framework", "Cross-platform", "https://python.langchain.com/docs/introduction/", "Framework for composing LLM chains, RAG pipelines, and tool-using agents."),
  item("python", "AI and NLP", "LlamaIndex", "py-eco-llamaindex", "Framework", "Cross-platform", "https://docs.llamaindex.ai/en/stable/", "Data framework for indexing and querying private data with LLMs."),

  item("python", "Computer Vision", "OpenCV", "py-eco-opencv", "Library", "Cross-platform", "https://docs.opencv.org/4.x/", "Real-time computer vision and image processing library (cv2)."),
  item("python", "Computer Vision", "Pillow", "py-eco-pillow", "Library", "Cross-platform", "https://pillow.readthedocs.io/en/stable/", "Friendly Python Imaging Library fork for image manipulation and formats."),
  item("python", "Computer Vision", "torchvision", "py-eco-torchvision", "Library", "Cross-platform", "https://pytorch.org/vision/stable/index.html", "PyTorch datasets, transforms, and pretrained vision architectures."),
  item("python", "Computer Vision", "Ultralytics YOLO", "py-eco-yolo", "Library", "Cross-platform", "https://docs.ultralytics.com/", "Real-time object detection, segmentation, and pose estimation models."),

  item("python", "Automation and Web Scraping", "Selenium", "py-eco-selenium-py", "Testing Tool", "Cross-platform", "https://www.selenium.dev/documentation/", "Browser automation framework in Python for testing and dynamic scraping."),
  item("python", "Automation and Web Scraping", "Playwright", "py-eco-playwright-py", "Testing Framework", "Cross-platform", "https://playwright.dev/python/docs/intro", "Fast modern headless browser automation and E2E testing for Python."),
  item("python", "Automation and Web Scraping", "BeautifulSoup", "py-eco-bs4", "Library", "Cross-platform", "https://www.crummy.com/software/BeautifulSoup/bs4/doc/", "HTML and XML parser for extracting structured data from web pages."),
  item("python", "Automation and Web Scraping", "Scrapy", "py-eco-scrapy", "Framework", "Cross-platform", "https://docs.scrapy.org/en/latest/", "Asynchronous web crawling and structured data extraction framework."),
  item("python", "Automation and Web Scraping", "Requests", "py-eco-requests", "Library", "Cross-platform", "https://requests.readthedocs.io/en/latest/", "Ergonomic synchronous HTTP client library for Python."),

  item("python", "GUI Development", "Tkinter", "py-eco-tkinter", "UI Toolkit", "Cross-platform (Stdlib)", "https://docs.python.org/3/library/tkinter.html", "Python's built-in standard GUI toolkit wrapping Tk."),
  item("python", "GUI Development", "PyQt", "py-eco-pyqt", "UI Toolkit", "Windows, Linux, macOS", "https://www.riverbankcomputing.com/static/Docs/PyQt6/", "Python bindings for the Qt application framework."),
  item("python", "GUI Development", "PySide", "py-eco-pyside", "UI Toolkit", "Windows, Linux, macOS", "https://doc.qt.io/qtforpython-6/", "Official Qt for Python bindings licensed under LGPL."),
  item("python", "GUI Development", "Kivy", "py-eco-kivy", "Framework", "Windows, Linux, macOS, Android, iOS", "https://kivy.org/doc/stable/", "Cross-platform NUI/touch Python framework for desktop and mobile."),
  item("python", "GUI Development", "Flet", "py-eco-flet", "Framework", "Web, Desktop, Mobile", "https://flet.dev/docs/", "Build Flutter-powered multi-platform UIs directly in Python."),

  item("python", "Testing", "pytest", "py-eco-pytest", "Testing Framework", "Cross-platform", "https://docs.pytest.org/en/stable/", "Modern Python testing framework with fixtures, parametrization, and plugins."),
  item("python", "Testing", "unittest", "py-eco-unittest", "Testing Framework", "Cross-platform (Stdlib)", "https://docs.python.org/3/library/unittest.html", "Built-in xUnit-style testing module in Python's standard library."),
  item("python", "Testing", "nose2", "py-eco-nose2", "Testing Framework", "Cross-platform (Legacy)", "https://docs.nose2.io/", "Successor to nose extending unittest; pytest is preferred for new projects."),
  item("python", "Testing", "Hypothesis", "py-eco-hypothesis", "Testing Framework", "Cross-platform", "https://hypothesis.readthedocs.io/en/latest/", "Property-based testing library that automatically generates edge-case inputs."),
  item("python", "Testing", "Robot Framework", "py-eco-robot", "Testing Framework", "Cross-platform", "https://robotframework.org/robotframework/latest/RobotFrameworkUserGuide.html", "Keyword-driven acceptance testing and RPA automation framework."),

  item("python", "Database and ORM", "SQLAlchemy", "py-eco-sqlalchemy", "ORM", "Cross-platform", "https://docs.sqlalchemy.org/en/20/", "Comprehensive Python SQL toolkit and Object Relational Mapper."),
  item("python", "Database and ORM", "Django ORM", "py-eco-django-orm", "ORM", "Cross-platform", "https://docs.djangoproject.com/en/stable/topics/db/models/", "Integrated Active Record ORM bundled with Django."),
  item("python", "Database and ORM", "Tortoise ORM", "py-eco-tortoise", "ORM", "Cross-platform", "https://tortoise.github.io/", "Asyncio-native Python ORM inspired by Django ORM."),
  item("python", "Database and ORM", "Peewee", "py-eco-peewee", "ORM", "Cross-platform", "https://docs.peewee-orm.com/en/latest/", "Small, expressive Python ORM supporting SQLite, MySQL, and Postgres."),
  item("python", "Database and ORM", "Alembic", "py-eco-alembic", "Development Tool", "Cross-platform", "https://alembic.sqlalchemy.org/en/latest/", "Lightweight database migration tool for SQLAlchemy."),

  item("python", "Async and Networking", "asyncio", "py-eco-asyncio", "Library", "Cross-platform (Stdlib)", "https://docs.python.org/3/library/asyncio.html", "Built-in event loop, coroutines, and async/await concurrency library."),
  item("python", "Async and Networking", "aiohttp", "py-eco-aiohttp", "Library", "Cross-platform", "https://docs.aiohttp.org/en/stable/", "Asynchronous HTTP client/server framework built on asyncio."),
  item("python", "Async and Networking", "httpx", "py-eco-httpx", "Library", "Cross-platform", "https://www.python-httpx.org/", "Modern sync/async HTTP/1.1 and HTTP/2 client for Python."),
  item("python", "Async and Networking", "websockets", "py-eco-websockets", "Library", "Cross-platform", "https://websockets.readthedocs.io/en/stable/", "Clean asyncio-based WebSocket client and server library."),
  item("python", "Async and Networking", "Celery", "py-eco-celery", "Framework", "Cross-platform", "https://docs.celeryq.dev/en/stable/", "Distributed task queue for background jobs and scheduled workloads."),

  item("python", "Development and Dependency Tools", "pip", "py-eco-pip", "Package Manager", "Cross-platform", "https://pip.pypa.io/en/stable/", "Standard Python package installer from PyPI."),
  item("python", "Development and Dependency Tools", "Poetry", "py-eco-poetry", "Package Manager", "Cross-platform", "https://python-poetry.org/docs/", "Dependency resolution, lockfile, and packaging tool for Python."),
  item("python", "Development and Dependency Tools", "uv", "py-eco-uv", "Package Manager", "Cross-platform", "https://docs.astral.sh/uv/", "Ultrafast Rust-powered Python package and project manager by Astral."),
  item("python", "Development and Dependency Tools", "PDM", "py-eco-pdm", "Package Manager", "Cross-platform", "https://pdm-project.org/en/latest/", "Modern PEP 582/621 compliant Python package and dependency manager."),
  item("python", "Development and Dependency Tools", "Ruff", "py-eco-ruff", "Development Tool", "Cross-platform", "https://docs.astral.sh/ruff/", "Extremely fast Python linter and code formatter written in Rust."),
  item("python", "Development and Dependency Tools", "mypy", "py-eco-mypy", "Development Tool", "Cross-platform", "https://mypy.readthedocs.io/en/stable/", "Optional static type checker for Python type annotations."),
  item("python", "Development and Dependency Tools", "Black", "py-eco-black", "Development Tool", "Cross-platform", "https://black.readthedocs.io/en/stable/", "Uncompromising deterministic Python code formatter."),
];

export const PRIORITY_CURRICULA = {
  ...JAVA_PRIORITY_CURRICULA,
  "cpp-eco-cmake": [
    {
      sequence: 1,
      title: "Beginner: CMakeLists.txt & Out-of-Source Builds",
      description: "Configure modern target-based CMake projects cleanly.",
      modules: [
        {
          sequence: 1,
          title: "CMake Targets & C++ Standards",
          difficulty: "Beginner",
          topics: [
            {
              title: "Modern Target-Based CMakeLists.txt",
              slug: "cmake-modern-targets",
              difficulty: "Beginner",
              estimatedMinutes: 35,
              theory:
                "CMake generates native build files (Ninja, Make, Visual Studio). Always build out-of-source (`cmake -B build && cmake --build build`) and set properties on targets.",
              code: "cmake_minimum_required(VERSION 3.20)\nproject(SmartHireCpp LANGUAGES CXX)\nset(CMAKE_CXX_STANDARD 20)\nadd_executable(app src/main.cpp)\ntarget_compile_options(app PRIVATE -Wall -Wextra)",
              dryRun: "cmake -B build configures build/ -> cmake --build build compiles src/main.cpp into build/app.",
              commonMistakes: ["Using global include_directories() instead of target_include_directories()."],
            },
          ],
        },
      ],
    },
  ],

  "js-eco-react": [
    {
      sequence: 1,
      title: "Beginner: Components, JSX & State Hooks",
      description: "Build reusable UI components with props and useState.",
      modules: [
        {
          sequence: 1,
          title: "React Rendering & Hooks",
          difficulty: "Beginner",
          topics: [
            {
              title: "Components, Props & useState",
              slug: "react-components-usestate",
              difficulty: "Beginner",
              estimatedMinutes: 35,
              theory:
                "React models UI as a pure function of state and props. Calling a state setter schedules a re-render and reconciles only changed DOM nodes.",
              code: 'import { useState } from "react";\nexport default function Counter() {\n  const [count, setCount] = useState(0);\n  return <button onClick={() => setCount(c => c + 1)}>Count: {count}</button>;\n}',
              dryRun: "Click button -> setCount(c => c + 1) queues state update -> React re-renders Counter with updated count.",
              commonMistakes: ["Mutating state arrays/objects directly instead of creating a new copy."],
            },
          ],
        },
      ],
    },
    {
      sequence: 2,
      title: "Intermediate: Effects, Data Fetching & Performance",
      description: "Manage side effects cleanly and build interactive dashboards.",
      modules: [
        {
          sequence: 1,
          title: "useEffect & Derived State",
          difficulty: "Intermediate",
          topics: [
            {
              title: "useEffect Cleanup & Race-Condition Safety",
              slug: "react-useeffect-cleanup",
              difficulty: "Intermediate",
              estimatedMinutes: 40,
              theory:
                "Use useEffect only to synchronize with external systems (APIs, timers, DOM listeners), and always return a cleanup function.",
              code: 'useEffect(() => {\n  const ctrl = new AbortController();\n  fetch("/api/items", { signal: ctrl.signal });\n  return () => ctrl.abort();\n}, []);',
              dryRun: "Mount -> starts fetch -> Unmount before completion -> cleanup calls ctrl.abort().",
              commonMistakes: ["Storing derived values in useState + useEffect instead of computing them during render."],
            },
          ],
        },
      ],
    },
  ],

  "py-eco-fastapi": [
    {
      sequence: 1,
      title: "Beginner: FastAPI Routes, Type Hints & Pydantic",
      description: "Build async Python APIs with automatic OpenAPI docs and validation.",
      modules: [
        {
          sequence: 1,
          title: "Async Endpoints & Pydantic Models",
          difficulty: "Beginner",
          topics: [
            {
              title: "Path/Query Params & Pydantic BaseModel",
              slug: "fastapi-pydantic-routes",
              difficulty: "Beginner",
              estimatedMinutes: 35,
              theory:
                "FastAPI uses Python type annotations + Pydantic v2 to validate request payloads, serialize responses, and generate /docs OpenAPI schemas automatically.",
              code: 'from fastapi import FastAPI\nfrom pydantic import BaseModel\n\napp = FastAPI()\n\nclass Item(BaseModel):\n    name: str\n    price: float\n\n@app.post("/items")\nasync def create_item(item: Item):\n    return {"created": item.name, "price": item.price}',
              dryRun: "POST /items -> Pydantic validates JSON types -> returns 422 on invalid input or 200 JSON on success.",
              commonMistakes: ["Running blocking synchronous CPU/DB calls inside `async def` routes and blocking the event loop."],
            },
          ],
        },
      ],
    },
  ],
};
