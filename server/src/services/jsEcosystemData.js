const jsItem = (
  ecosystemCategory,
  name,
  slug,
  entityType,
  platformSupport,
  officialDocsUrl,
  description
) => ({
  parentLanguageSlug: "javascript",
  ecosystemCategory,
  name,
  slug,
  entityType,
  platformSupport,
  officialDocsUrl,
  description,
  primaryLanguage: "JavaScript",
});

export const JS_ECOSYSTEM_CATEGORIES = [
  "Frontend UI Libraries and Frameworks",
  "Meta-Frameworks and Full-Stack Frameworks",
  "Backend Frameworks",
  "JavaScript Runtimes and Server Platforms",
  "State Management",
  "CSS and UI Libraries",
  "Testing Frameworks and Tools",
  "Build Tools and Development Tools",
  "API Communication and Data Fetching",
  "Animation, Graphics and Visualization",
  "Database and ORM Libraries",
  "Authentication and Security Libraries",
  "Real-Time and Communication",
  "Utility and Productivity Libraries",
];

export const JS_ECOSYSTEM_INVENTORY = [
  // A. Frontend UI Libraries and Frameworks
  jsItem("Frontend UI Libraries and Frameworks", "React", "js-eco-react", "Library", "Web & React Native", "https://react.dev/learn", "Declarative component-based UI library using Virtual DOM, Fiber, and Hooks."),
  jsItem("Frontend UI Libraries and Frameworks", "Angular", "js-eco-angular", "Framework", "Web (TypeScript-first)", "https://angular.dev/overview", "Full-featured enterprise web application framework with DI, signals, and router."),
  jsItem("Frontend UI Libraries and Frameworks", "Vue.js", "js-eco-vue", "Framework", "Web", "https://vuejs.org/guide/introduction.html", "Approachable progressive UI framework with Composition API and reactivity."),
  jsItem("Frontend UI Libraries and Frameworks", "Svelte", "js-eco-svelte", "Framework", "Web (Compiler-first)", "https://svelte.dev/docs", "Compiler-first UI framework emitting minimal DOM updates without Virtual DOM."),
  jsItem("Frontend UI Libraries and Frameworks", "SolidJS", "js-eco-solidjs", "Library", "Web", "https://docs.solidjs.com/", "Fine-grained reactive UI library using signals without Virtual DOM diffing."),
  jsItem("Frontend UI Libraries and Frameworks", "Preact", "js-eco-preact", "Library", "Web", "https://preactjs.com/guide/v10/getting-started", "Fast 3kB alternative to React with compatible modern Hooks API."),
  jsItem("Frontend UI Libraries and Frameworks", "Lit", "js-eco-lit", "Library", "Web Components", "https://lit.dev/docs/", "Simple library for building fast, lightweight standard Web Components."),
  jsItem("Frontend UI Libraries and Frameworks", "Alpine.js", "js-eco-alpine", "Library", "Web (HTML-first)", "https://alpinejs.dev/start-here", "Rugged, minimal tool for composing reactive behavior directly in HTML markup."),

  // B. Meta-Frameworks and Full-Stack Frameworks
  jsItem("Meta-Frameworks and Full-Stack Frameworks", "Next.js", "js-eco-nextjs", "Framework", "Node.js / Edge", "https://nextjs.org/docs", "Full-stack React framework with App Router, Server Components, SSR, and Server Actions."),
  jsItem("Meta-Frameworks and Full-Stack Frameworks", "Nuxt", "js-eco-nuxt", "Framework", "Node.js / Edge", "https://nuxt.com/docs", "Full-stack Vue framework with file-based routing, SSR, and Nitro server engine."),
  jsItem("Meta-Frameworks and Full-Stack Frameworks", "SvelteKit", "js-eco-sveltekit", "Framework", "Node.js / Edge", "https://svelte.dev/docs/kit/introduction", "Official full-stack web framework for Svelte."),
  jsItem("Meta-Frameworks and Full-Stack Frameworks", "Remix / React Router Framework", "js-eco-remix", "Framework", "Node.js / Edge", "https://reactrouter.com/home", "Web-standards React framework built around nested routes, loaders, and actions."),
  jsItem("Meta-Frameworks and Full-Stack Frameworks", "Astro", "js-eco-astro", "Framework", "Node.js / Static", "https://docs.astro.build/en/getting-started/", "Content-focused web framework using Islands Architecture for zero-JS by default."),
  jsItem("Meta-Frameworks and Full-Stack Frameworks", "Gatsby", "js-eco-gatsby", "Framework", "Node.js (Mature/Legacy)", "https://www.gatsbyjs.com/docs/", "React static site generator; Next.js and Astro are generally preferred for new builds."),
  jsItem("Meta-Frameworks and Full-Stack Frameworks", "RedwoodJS", "js-eco-redwood", "Framework", "Node.js + Prisma + GraphQL", "https://docs.redwoodjs.com/", "Opinionated full-stack JS/TS startup framework."),

  // C. Backend Frameworks
  jsItem("Backend Frameworks", "Express.js", "js-eco-express", "Framework", "Node.js", "https://expressjs.com/", "Minimalist, unopinionated Node.js web framework for REST APIs and middleware."),
  jsItem("Backend Frameworks", "NestJS", "js-eco-nestjs", "Framework", "Node.js (TypeScript)", "https://docs.nestjs.com/", "Modular enterprise Node.js framework with Dependency Injection and decorators."),
  jsItem("Backend Frameworks", "Fastify", "js-eco-fastify", "Framework", "Node.js", "https://fastify.dev/docs/latest/", "High-throughput, low-overhead Node.js framework with JSON schema validation."),
  jsItem("Backend Frameworks", "Koa", "js-eco-koa", "Framework", "Node.js", "https://koajs.com/", "Lightweight async/await middleware web framework by the Express team."),
  jsItem("Backend Frameworks", "Hono", "js-eco-hono", "Framework", "Edge / Node / Deno / Bun", "https://hono.dev/docs/", "Ultrafast Web Standards routing framework for Edge runtimes and Node.js."),
  jsItem("Backend Frameworks", "AdonisJS", "js-eco-adonisjs", "Framework", "Node.js (TypeScript)", "https://docs.adonisjs.com/", "Batteries-included TypeScript MVC backend framework for Node.js."),
  jsItem("Backend Frameworks", "Hapi", "js-eco-hapi", "Framework", "Node.js", "https://hapi.dev/tutorials/", "Configuration-centric Node.js framework for secure enterprise APIs."),
  jsItem("Backend Frameworks", "Meteor", "js-eco-meteor", "Framework", "Node.js (Full-Stack)", "https://docs.meteor.com/", "Full-stack real-time JavaScript platform with DDP pub/sub."),

  // D. JavaScript Runtimes and Server Platforms
  jsItem("JavaScript Runtimes and Server Platforms", "Node.js", "js-eco-nodejs", "Runtime", "Windows, Linux, macOS", "https://nodejs.org/docs/latest/api/", "V8 + libuv JavaScript server runtime (not a frontend framework) powering backend APIs."),
  jsItem("JavaScript Runtimes and Server Platforms", "Deno", "js-eco-deno", "Runtime", "Windows, Linux, macOS", "https://docs.deno.com/", "Secure-by-default TypeScript/JavaScript runtime with explicit permissions."),
  jsItem("JavaScript Runtimes and Server Platforms", "Bun", "js-eco-bun", "Runtime", "macOS, Linux, Windows", "https://bun.sh/docs", "Fast JavaScriptCore runtime combining bundler, test runner, and package manager."),

  // E. State Management
  jsItem("State Management", "Redux Toolkit", "js-eco-redux-toolkit", "Library", "Web / React", "https://redux-toolkit.js.org/", "Official toolset for predictable, immutable global state in React applications."),
  jsItem("State Management", "Zustand", "js-eco-zustand", "Library", "Web / React", "https://zustand.docs.pmnd.rs/", "Minimalist hook-based state management library without provider boilerplate."),
  jsItem("State Management", "MobX", "js-eco-mobx", "Library", "Web", "https://mobx.js.org/README.html", "Observable-based transparent functional reactive state management."),
  jsItem("State Management", "Jotai", "js-eco-jotai", "Library", "Web / React", "https://jotai.org/docs/introduction", "Primitive, atomic bottom-up state management for React."),
  jsItem("State Management", "Recoil", "js-eco-recoil", "Library", "Web / React (Maintenance)", "https://recoiljs.org/docs/introduction/getting-started/", "Experimental atom-based React state library; Jotai or Zustand are preferred today."),
  jsItem("State Management", "Pinia", "js-eco-pinia", "Library", "Web / Vue", "https://pinia.vuejs.org/", "Official type-safe store library for Vue 3."),
  jsItem("State Management", "XState", "js-eco-xstate", "Library", "JS / TS (Framework-agnostic)", "https://stately.ai/docs/xstate", "Finite state machines and statecharts for complex UI and workflow logic."),

  // F. CSS and UI Libraries
  jsItem("CSS and UI Libraries", "Tailwind CSS", "js-eco-tailwind", "Framework", "Web", "https://tailwindcss.com/docs", "Utility-first CSS framework for rapidly composing custom user interfaces."),
  jsItem("CSS and UI Libraries", "Bootstrap", "js-eco-bootstrap", "UI Toolkit", "Web", "https://getbootstrap.com/docs/", "Responsive grid system and prebuilt CSS/JS component toolkit."),
  jsItem("CSS and UI Libraries", "Material UI", "js-eco-mui", "UI Toolkit", "Web / React", "https://mui.com/material-ui/getting-started/", "React component library implementing Google's Material Design."),
  jsItem("CSS and UI Libraries", "Ant Design", "js-eco-antd", "UI Toolkit", "Web / React", "https://ant.design/docs/react/introduce", "Enterprise React UI design system and data-dense component library."),
  jsItem("CSS and UI Libraries", "Chakra UI", "js-eco-chakra", "UI Toolkit", "Web / React", "https://chakra-ui.com/docs/get-started/installation", "Accessible, composable React component library with style props."),
  jsItem("CSS and UI Libraries", "Mantine", "js-eco-mantine", "UI Toolkit", "Web / React", "https://mantine.dev/getting-started/", "Full-featured React UI components and hooks library with TypeScript support."),
  jsItem("CSS and UI Libraries", "Shadcn UI", "js-eco-shadcn", "UI Toolkit", "React + Tailwind + Radix", "https://ui.shadcn.com/docs", "Copy-paste accessible React components built on Radix Primitives and Tailwind CSS."),
  jsItem("CSS and UI Libraries", "DaisyUI", "js-eco-daisyui", "UI Toolkit", "Tailwind CSS Plugin", "https://daisyui.com/docs/intro/", "Semantic component class plugin for Tailwind CSS."),
  jsItem("CSS and UI Libraries", "Styled Components", "js-eco-styled-components", "Library", "React (CSS-in-JS)", "https://styled-components.com/docs", "Runtime CSS-in-JS library using tagged template literals."),
  jsItem("CSS and UI Libraries", "Emotion", "js-eco-emotion", "Library", "JS / React (CSS-in-JS)", "https://emotion.sh/docs/introduction", "Performant CSS-in-JS library powering Material UI and Chakra UI."),

  // G. Testing Frameworks and Tools
  jsItem("Testing Frameworks and Tools", "Jest", "js-eco-jest", "Testing Framework", "Node.js", "https://jestjs.io/docs/getting-started", "Zero-config JavaScript testing framework with mocking and snapshots."),
  jsItem("Testing Frameworks and Tools", "Vitest", "js-eco-vitest", "Testing Framework", "Vite / Node.js", "https://vitest.dev/guide/", "Blazing-fast Vite-native unit testing framework with Jest-compatible API."),
  jsItem("Testing Frameworks and Tools", "Mocha", "js-eco-mocha", "Testing Framework", "Node.js & Browser", "https://mochajs.org/", "Flexible asynchronous JavaScript test runner."),
  jsItem("Testing Frameworks and Tools", "Chai", "js-eco-chai", "Library", "Node.js & Browser", "https://www.chaijs.com/guide/", "BDD/TDD assertion library commonly paired with Mocha."),
  jsItem("Testing Frameworks and Tools", "Jasmine", "js-eco-jasmine", "Testing Framework", "Node.js & Browser", "https://jasmine.github.io/", "Standalone BDD testing framework with zero external dependencies."),
  jsItem("Testing Frameworks and Tools", "Playwright", "js-eco-playwright-js", "Testing Framework", "Chromium, Firefox, WebKit", "https://playwright.dev/docs/intro", "Reliable cross-browser end-to-end testing framework by Microsoft."),
  jsItem("Testing Frameworks and Tools", "Cypress", "js-eco-cypress", "Testing Framework", "Browsers", "https://docs.cypress.io/", "Interactive browser E2E and component testing runner."),
  jsItem("Testing Frameworks and Tools", "Testing Library", "js-eco-testing-library", "Library", "DOM / React / Vue", "https://testing-library.com/docs/", "User-centric DOM testing utilities encouraging accessible queries."),
  jsItem("Testing Frameworks and Tools", "Puppeteer", "js-eco-puppeteer", "Testing Tool", "Node.js + Chrome/Firefox", "https://pptr.dev/", "Headless Chrome/Chromium automation library via DevTools Protocol."),
  jsItem("Testing Frameworks and Tools", "Supertest", "js-eco-supertest", "Testing Tool", "Node.js HTTP", "https://github.com/ladjs/supertest", "SuperAgent-driven library for testing Node.js HTTP/Express APIs."),

  // H. Build Tools and Development Tools
  jsItem("Build Tools and Development Tools", "Vite", "js-eco-vite", "Build Tool", "Node.js", "https://vite.dev/guide/", "Modern frontend build tool with instant ESM dev server and Rollup production bundling."),
  jsItem("Build Tools and Development Tools", "Webpack", "js-eco-webpack", "Build Tool", "Node.js", "https://webpack.js.org/concepts/", "Extensible static module bundler with rich loader and plugin ecosystem."),
  jsItem("Build Tools and Development Tools", "Rollup", "js-eco-rollup", "Build Tool", "Node.js", "https://rollupjs.org/guide/en/", "ES module bundler ideal for libraries and tree-shaken builds."),
  jsItem("Build Tools and Development Tools", "esbuild", "js-eco-esbuild", "Build Tool", "Cross-platform", "https://esbuild.github.io/", "Extremely fast Go-based JS/TS bundler and minifier."),
  jsItem("Build Tools and Development Tools", "Parcel", "js-eco-parcel", "Build Tool", "Node.js", "https://parceljs.org/docs/", "Zero-configuration web application bundler."),
  jsItem("Build Tools and Development Tools", "Turbopack", "js-eco-turbopack", "Build Tool", "Node.js / Next.js", "https://nextjs.org/docs/app/api-reference/turbopack", "Rust-powered incremental bundler integrated into Next.js."),
  jsItem("Build Tools and Development Tools", "Babel", "js-eco-babel", "Compiler Tool", "Node.js", "https://babeljs.io/docs/", "JavaScript compiler transforming modern ESNext/JSX syntax for older targets."),
  jsItem("Build Tools and Development Tools", "SWC", "js-eco-swc", "Compiler Tool", "Rust / Node.js", "https://swc.rs/docs/getting-started", "Rust-based super-fast JS/TS compiler used by Next.js and Vite."),
  jsItem("Build Tools and Development Tools", "ESLint", "js-eco-eslint", "Development Tool", "Node.js", "https://eslint.org/docs/latest/", "Pluggable static code linter for catching JavaScript/TypeScript issues."),
  jsItem("Build Tools and Development Tools", "Prettier", "js-eco-prettier", "Development Tool", "Node.js", "https://prettier.io/docs/en/", "Opinionated code formatter enforcing consistent style across teams."),
  jsItem("Build Tools and Development Tools", "Biome", "js-eco-biome", "Development Tool", "Rust / CLI", "https://biomejs.dev/guides/getting-started/", "Fast all-in-one Rust toolchain for formatting and linting JS/TS."),

  // I. API Communication and Data Fetching
  jsItem("API Communication and Data Fetching", "Axios", "js-eco-axios", "Library", "Browser & Node.js", "https://axios-http.com/docs/intro", "Promise-based HTTP client with interceptors and automatic JSON transforms."),
  jsItem("API Communication and Data Fetching", "Fetch API", "js-eco-fetch-api", "API", "Web & Node.js 18+", "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API", "Built-in Web Standard promise-based interface for making HTTP requests."),
  jsItem("API Communication and Data Fetching", "TanStack Query", "js-eco-tanstack-query", "Library", "React / Vue / Solid", "https://tanstack.com/query/latest/docs/framework/react/overview", "Async server-state library for caching, deduplication, and background refetching."),
  jsItem("API Communication and Data Fetching", "SWR", "js-eco-swr", "Library", "React", "https://swr.vercel.app/docs/getting-started", "Lightweight React Hooks library for stale-while-revalidate data fetching."),
  jsItem("API Communication and Data Fetching", "Apollo Client", "js-eco-apollo", "Library", "Web / React", "https://www.apollographql.com/docs/react/", "Full-featured GraphQL client with normalized cache."),
  jsItem("API Communication and Data Fetching", "Relay", "js-eco-relay", "Framework", "React + GraphQL", "https://relay.dev/docs/", "Meta's compiler-driven GraphQL client for data-intensive React apps."),
  jsItem("API Communication and Data Fetching", "urql", "js-eco-urql", "Library", "React / Vue / Svelte", "https://commerce.nearform.com/open-source/urql/docs/", "Lightweight, extensible GraphQL client."),
  jsItem("API Communication and Data Fetching", "tRPC", "js-eco-trpc", "Library", "TypeScript Full-Stack", "https://trpc.io/docs", "End-to-end type-safe RPC APIs without schemas or code generation."),

  // J. Animation, Graphics and Visualization
  jsItem("Animation, Graphics and Visualization", "Framer Motion / Motion", "js-eco-framer-motion", "Library", "React / Web", "https://motion.dev/docs/react-quick-start", "Declarative physics-based animation library for React."),
  jsItem("Animation, Graphics and Visualization", "GSAP", "js-eco-gsap", "Library", "Web", "https://gsap.com/docs/v3/", "High-performance timeline animation library for DOM, SVG, and Canvas."),
  jsItem("Animation, Graphics and Visualization", "Three.js", "js-eco-threejs", "Library", "WebGL / WebGPU", "https://threejs.org/docs/", "Cross-browser 3D graphics library built over WebGL."),
  jsItem("Animation, Graphics and Visualization", "D3.js", "js-eco-d3", "Library", "Web (SVG/Canvas)", "https://d3js.org/getting-started", "Data-Driven Documents library for bespoke interactive data visualizations."),
  jsItem("Animation, Graphics and Visualization", "Chart.js", "js-eco-chartjs", "Library", "Web (Canvas)", "https://www.chartjs.org/docs/latest/", "Simple, responsive HTML5 Canvas charting library."),
  jsItem("Animation, Graphics and Visualization", "ECharts", "js-eco-echarts", "Library", "Web (Canvas/SVG)", "https://echarts.apache.org/en/index.html", "Apache interactive charting and data visualization library for dashboards."),
  jsItem("Animation, Graphics and Visualization", "Anime.js", "js-eco-animejs", "Library", "Web", "https://animejs.com/documentation/", "Lightweight JavaScript animation engine for CSS, SVG, and DOM."),
  jsItem("Animation, Graphics and Visualization", "Lottie", "js-eco-lottie", "Library", "Web / Mobile", "https://airbnb.io/lottie/", "Render Adobe After Effects vector animations natively on web and mobile."),

  // K. Database and ORM Libraries
  jsItem("Database and ORM Libraries", "Prisma", "js-eco-prisma", "ORM", "Node.js / TypeScript", "https://www.prisma.io/docs", "Type-safe ORM with declarative schema, migrations, and generated client."),
  jsItem("Database and ORM Libraries", "Drizzle ORM", "js-eco-drizzle", "ORM", "Node / Edge / Bun", "https://orm.drizzle.team/docs/overview", "Lightweight, SQL-like headless TypeScript ORM."),
  jsItem("Database and ORM Libraries", "Sequelize", "js-eco-sequelize", "ORM", "Node.js", "https://sequelize.org/docs/v6/", "Promise-based Node.js ORM for Postgres, MySQL, MariaDB, and SQLite."),
  jsItem("Database and ORM Libraries", "TypeORM", "js-eco-typeorm", "ORM", "Node.js / TypeScript", "https://typeorm.io/", "Decorator-driven Data Mapper and Active Record ORM."),
  jsItem("Database and ORM Libraries", "Mongoose", "js-eco-mongoose", "ORM", "Node.js", "https://mongoosejs.com/docs/guide.html", "Schema-based MongoDB Object Data Modeling (ODM) library."),
  jsItem("Database and ORM Libraries", "Knex.js", "js-eco-knex", "Library", "Node.js", "https://knexjs.org/guide/", "Batteries-included SQL query builder and migration tool."),
  jsItem("Database and ORM Libraries", "MikroORM", "js-eco-mikroorm", "ORM", "Node.js / TypeScript", "https://mikro-orm.io/docs", "TypeScript ORM implementing the Data Mapper, Unit of Work, and Identity Map patterns."),
  jsItem("Database and ORM Libraries", "Kysely", "js-eco-kysely", "Library", "Node / Edge / Bun", "https://kysely.dev/docs/getting-started", "Type-safe TypeScript SQL query builder."),

  // L. Authentication and Security Libraries
  jsItem("Authentication and Security Libraries", "Passport.js", "js-eco-passport", "Library", "Express / Node.js", "https://www.passportjs.org/docs/", "Strategy-based authentication middleware for Node.js (OAuth, Local, JWT)."),
  jsItem("Authentication and Security Libraries", "Auth.js", "js-eco-authjs", "Framework", "Next.js / SvelteKit / Express", "https://authjs.dev/getting-started", "Authentication framework for OAuth, email, and credentials across modern JS apps."),
  jsItem("Authentication and Security Libraries", "Lucia", "js-eco-lucia", "Library", "JS / TS (Reference/Deprecated v3)", "https://lucia-auth.com/", "Now transitioned to an educational auth reference resource rather than an active npm library."),
  jsItem("Authentication and Security Libraries", "jsonwebtoken", "js-eco-jsonwebtoken", "Library", "Node.js", "https://github.com/auth0/node-jsonwebtoken", "JWT signing and verification library for Node.js."),
  jsItem("Authentication and Security Libraries", "jose", "js-eco-jose", "Library", "Node / Edge / Browser", "https://github.com/panva/jose", "Standards-compliant zero-dependency JWS, JWE, JWT, and JWK library."),
  jsItem("Authentication and Security Libraries", "bcrypt", "js-eco-bcrypt", "Library", "Node.js", "https://github.com/kelektiv/node.bcrypt.js", "Adaptive password hashing library (never store plaintext passwords)."),
  jsItem("Authentication and Security Libraries", "Helmet", "js-eco-helmet", "Library", "Express / Node.js", "https://helmetjs.github.io/", "Sets secure HTTP response headers (CSP, HSTS, X-Frame-Options)."),
  jsItem("Authentication and Security Libraries", "express-rate-limit", "js-eco-rate-limit", "Library", "Express / Node.js", "https://express-rate-limit.mintlify.app/overview", "Basic rate-limiting middleware to protect Express endpoints from brute force."),

  // M. Real-Time and Communication
  jsItem("Real-Time and Communication", "Socket.IO", "js-eco-socketio", "Library", "Node.js & Browser", "https://socket.io/docs/v4/", "Bidirectional, event-based real-time communication with rooms and fallbacks."),
  jsItem("Real-Time and Communication", "ws", "js-eco-ws", "Library", "Node.js", "https://github.com/websockets/ws", "Fast, minimalist, RFC-compliant WebSocket client and server for Node.js."),
  jsItem("Real-Time and Communication", "WebRTC APIs", "js-eco-webrtc", "API", "Web Browsers", "https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API", "Peer-to-peer audio, video, and data channel browser APIs."),
  jsItem("Real-Time and Communication", "Pusher", "js-eco-pusher", "SDK", "Web & Node.js", "https://pusher.com/docs/", "Hosted pub/sub channels and real-time event SDK."),
  jsItem("Real-Time and Communication", "Ably", "js-eco-ably", "SDK", "Web & Node.js", "https://ably.com/docs", "Managed real-time messaging infrastructure SDK with pub/sub and presence."),
  jsItem("Real-Time and Communication", "Server-Sent Events (SSE)", "js-eco-sse", "API", "Web & Node.js", "https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events", "Unidirectional HTTP streaming from server to browser via EventSource."),

  // N. Utility and Productivity Libraries
  jsItem("Utility and Productivity Libraries", "Lodash", "js-eco-lodash", "Library", "Browser & Node.js", "https://lodash.com/docs/", "Modular utility library for deep cloning, debouncing, throttling, and collections."),
  jsItem("Utility and Productivity Libraries", "Ramda", "js-eco-ramda", "Library", "Browser & Node.js", "https://ramdajs.com/docs/", "Practical functional programming library with auto-curried, data-last functions."),
  jsItem("Utility and Productivity Libraries", "date-fns", "js-eco-date-fns", "Library", "Browser & Node.js", "https://date-fns.org/docs/Getting-Started", "Modern, tree-shakeable immutable date utility library."),
  jsItem("Utility and Productivity Libraries", "Day.js", "js-eco-dayjs", "Library", "Browser & Node.js", "https://day.js.org/docs/en/installation/installation", "Fast 2kB immutable alternative to Moment.js with a similar API."),
  jsItem("Utility and Productivity Libraries", "Moment.js", "js-eco-moment", "Library", "Web/Node (Legacy - Maintenance)", "https://momentjs.com/docs/", "Legacy mutable date library in maintenance mode; migrate to date-fns, Day.js, or Temporal."),
  jsItem("Utility and Productivity Libraries", "Zod", "js-eco-zod", "Library", "TypeScript & JS", "https://zod.dev/", "TypeScript-first schema declaration and runtime validation library."),
  jsItem("Utility and Productivity Libraries", "Yup", "js-eco-yup", "Library", "Browser & Node.js", "https://github.com/jquense/yup", "Schema builder for runtime value parsing and form validation."),
  jsItem("Utility and Productivity Libraries", "RxJS", "js-eco-rxjs", "Library", "Browser & Node.js", "https://rxjs.dev/guide/overview", "Reactive Extensions library for composing async and event-based Observables."),
  jsItem("Utility and Productivity Libraries", "RxDB", "js-eco-rxdb", "Library", "Browser / Offline-First", "https://rxdb.info/", "Local-first, reactive client-side NoSQL database for JS apps."),
  jsItem("Utility and Productivity Libraries", "UUID", "js-eco-uuid", "Library", "Browser & Node.js", "https://github.com/uuidjs/uuid", "RFC 4122/9562 compliant UUID generator (v4, v7)."),
  jsItem("Utility and Productivity Libraries", "Nano ID", "js-eco-nanoid", "Library", "Browser & Node.js", "https://github.com/ai/nanoid", "Tiny, secure, URL-friendly unique string ID generator."),
];

export const JS_PRIORITY_CURRICULA = {
  "js-eco-react": [
    {
      sequence: 1,
      title: "Beginner: JSX, Components, Props & State",
      description: "Understand why React exists, how Vite bootstraps a project, and how props + useState drive UI.",
      modules: [
        {
          sequence: 1,
          title: "React Fundamentals & Hooks",
          difficulty: "Beginner",
          topics: [
            {
              title: "Components, JSX, Props & useState",
              slug: "react-components-usestate",
              difficulty: "Beginner",
              estimatedMinutes: 35,
              theory:
                "React models UI as a pure function of state and props: UI = f(state, props). Never mutate state directly; call the state setter so React schedules a re-render and updates only changed DOM nodes.",
              code: 'import { useState } from "react";\nexport default function Counter({ step = 1 }) {\n  const [count, setCount] = useState(0);\n  return (\n    <button onClick={() => setCount((c) => c + step)}>\n      Count: {count}\n    </button>\n  );\n}',
              dryRun: "Initial render: count=0. Click button -> functional updater (c) => c + step computes 1 -> React re-renders button text to 'Count: 1'.",
              commonMistakes: [
                "Using `setCount(count + 1)` multiple times in one handler instead of functional `setCount(c => c + 1)`.",
                "Forgetting stable `key` props when rendering `.map()` lists.",
              ],
            },
            {
              title: "useEffect, API Calls & Loading/Error States",
              slug: "react-useeffect-cleanup",
              difficulty: "Beginner",
              estimatedMinutes: 40,
              theory:
                "useEffect synchronizes a component with external systems (HTTP APIs, timers, event listeners). Always track loading/error states and return a cleanup function (e.g. AbortController.abort()) to prevent race conditions.",
              code: 'useEffect(() => {\n  const ctrl = new AbortController();\n  fetch("/api/jobs", { signal: ctrl.signal })\n    .then((r) => r.json())\n    .then(setJobs)\n    .catch((err) => { if (err.name !== "AbortError") setError(err.message); });\n  return () => ctrl.abort();\n}, []);',
              dryRun: "Mount -> starts fetch -> if unmounted early, cleanup aborts in-flight request cleanly.",
              commonMistakes: ["Omitting the dependency array `[]`, causing an infinite fetch-render loop."],
            },
          ],
        },
      ],
    },
    {
      sequence: 2,
      title: "Intermediate: Custom Hooks, Routing & State",
      description: "Build scalable apps with useRef, useMemo, useCallback, Custom Hooks, React Router, and TanStack Query.",
      modules: [
        {
          sequence: 1,
          title: "Custom Hooks, Context & Code Splitting",
          difficulty: "Intermediate",
          topics: [
            {
              title: "Custom Hooks, useMemo/useCallback & Lazy Loading",
              slug: "react-custom-hooks-lazy",
              difficulty: "Intermediate",
              estimatedMinutes: 45,
              theory:
                "Extract reusable stateful logic into `useX` custom hooks. Use React.lazy + Suspense to split large route bundles and Error Boundaries to catch rendering failures gracefully.",
              code: 'const AdminPage = React.lazy(() => import("./AdminPage"));\n<Suspense fallback={<p>Loading...</p>}><AdminPage /></Suspense>',
              dryRun: "User navigates to /admin -> browser downloads AdminPage chunk on demand -> Suspense renders fallback until ready.",
              commonMistakes: ["Overusing useMemo/useCallback for trivial calculations where the overhead exceeds the gain."],
            },
          ],
        },
      ],
    },
    {
      sequence: 3,
      title: "Advanced: Fiber Architecture, Reconciliation & Performance",
      description: "Understand Virtual DOM diffing, Fiber scheduling, concurrent rendering, and production profiling.",
      modules: [
        {
          sequence: 1,
          title: "React Internals & Production Architecture",
          difficulty: "Advanced",
          topics: [
            {
              title: "Reconciliation, Fiber Architecture & Profiler",
              slug: "react-fiber-reconciliation",
              difficulty: "Advanced",
              estimatedMinutes: 50,
              theory:
                "React Fiber breaks rendering work into incremental units so high-priority updates (typing, clicks) can interrupt low-priority transitions (`useTransition`). Reconciliation compares element types and `key`s in O(n) heuristic time.",
              code: 'const [isPending, startTransition] = useTransition();\nstartTransition(() => setFilteredList(heavyFilter(query)));',
              dryRun: "Input typing updates immediately -> heavyFilter runs in a non-blocking transition.",
              commonMistakes: ["Using array index as `key` on reorderable lists, breaking Fiber state reconciliation."],
            },
          ],
        },
      ],
    },
  ],

  "js-eco-nodejs": [
    {
      sequence: 1,
      title: "Beginner: Node.js Runtime, Modules & Built-in APIs",
      description: "Runtime vs framework, CommonJS vs ESM, fs/path/http, and environment variables.",
      modules: [
        {
          sequence: 1,
          title: "Core Modules & HTTP Server",
          difficulty: "Beginner",
          topics: [
            {
              title: "Runtime vs Framework, ESM & Built-in http Server",
              slug: "nodejs-runtime-http",
              difficulty: "Beginner",
              estimatedMinutes: 35,
              theory:
                "Node.js is a JavaScript runtime built on V8 and libuv — not a framework. It executes JS outside the browser and provides built-in `fs`, `path`, `os`, and `http` modules.",
              code: 'import http from "node:http";\nconst server = http.createServer((req, res) => {\n  res.writeHead(200, { "Content-Type": "application/json" });\n  res.end(JSON.stringify({ ok: true }));\n});\nserver.listen(3000);',
              dryRun: "Request arrives on port 3000 -> libuv notifies event loop -> callback writes 200 JSON response.",
              commonMistakes: ["Using synchronous `fs.readFileSync` inside request handlers, blocking all concurrent clients."],
            },
          ],
        },
      ],
    },
    {
      sequence: 2,
      title: "Intermediate & Advanced: Event Loop, Streams & Clustering",
      description: "Event loop phases, microtasks, backpressure, Worker Threads, and graceful shutdown.",
      modules: [
        {
          sequence: 1,
          title: "Event Loop Internals & Streams",
          difficulty: "Advanced",
          topics: [
            {
              title: "Event Loop Phases, Backpressure & Graceful Shutdown",
              slug: "nodejs-eventloop-streams",
              difficulty: "Advanced",
              estimatedMinutes: 50,
              theory:
                "Node's single-threaded event loop drains `process.nextTick` and Promise microtasks between phases. Use `stream.pipeline()` for backpressure-safe file/network streaming and handle SIGTERM for graceful shutdown.",
              code: 'process.on("SIGTERM", () => {\n  server.close(() => process.exit(0));\n});',
              dryRun: "SIGTERM stops new connections -> finishes active requests -> exits cleanly with code 0.",
              commonMistakes: ["Offloading heavy CPU crypto/parsing to the main event loop instead of Worker Threads."],
            },
          ],
        },
      ],
    },
  ],

  "js-eco-express": [
    {
      sequence: 1,
      title: "Beginner to Advanced: Routing, Middleware & Security",
      description: "Build production Express REST APIs with Router, validation, rate limiting, and Helmet.",
      modules: [
        {
          sequence: 1,
          title: "Middleware Pipeline & Error Handling",
          difficulty: "Intermediate",
          topics: [
            {
              title: "Express Middleware, Routers & Centralized Error Handler",
              slug: "express-middleware-errors",
              difficulty: "Intermediate",
              estimatedMinutes: 40,
              theory:
                "Express processes requests through a sequential middleware pipeline `(req, res, next)`. A 4-argument `(err, req, res, next)` handler catches forwarded errors centrally.",
              code: 'app.use(helmet());\napp.use("/api/users", userRouter);\napp.use((err, req, res, next) => {\n  res.status(err.statusCode || 500).json({ message: err.message });\n});',
              dryRun: "Request -> helmet headers -> userRouter -> if next(err) called -> jumps straight to 4-arg error handler.",
              commonMistakes: ["Registering the error handler BEFORE routes instead of at the bottom of the middleware stack."],
            },
          ],
        },
      ],
    },
  ],

  "js-eco-nextjs": [
    {
      sequence: 1,
      title: "Beginner to Advanced: App Router, RSC & Server Actions",
      description: "Modern stable Next.js App Router architecture, Server vs Client Components, and caching.",
      modules: [
        {
          sequence: 1,
          title: "App Router & Server Components",
          difficulty: "Intermediate",
          topics: [
            {
              title: "App Router, Server vs Client Components & Server Actions",
              slug: "nextjs-app-router-rsc",
              difficulty: "Intermediate",
              estimatedMinutes: 45,
              theory:
                "In the Next.js App Router, components are Server Components by default (zero client JS bundle, direct DB access). Add `'use client'` only at interactive leaf components.",
              code: '// app/dashboard/page.jsx (Server Component)\nexport default async function DashboardPage() {\n  const stats = await getStats();\n  return <main><h1>Total: {stats.total}</h1></main>;\n}',
              dryRun: "Request hits /dashboard -> runs async Server Component on server -> streams rendered HTML + RSC payload.",
              commonMistakes: ["Marking root layouts `'use client'`, forcing the entire subtree into the client bundle."],
            },
          ],
        },
      ],
    },
  ],
};
