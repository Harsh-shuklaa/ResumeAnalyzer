const jItem = (
  ecosystemCategory,
  name,
  slug,
  entityType,
  platformSupport,
  officialDocsUrl,
  description
) => ({
  parentLanguageSlug: "java",
  ecosystemCategory,
  name,
  slug,
  entityType,
  platformSupport,
  officialDocsUrl,
  description,
  primaryLanguage: "Java",
});

export const JAVA_ECOSYSTEM_CATEGORIES = [
  "Backend Development Frameworks",
  "ORM and Database Libraries",
  "API Development and Networking",
  "Testing Frameworks",
  "Build and Dependency Management",
  "Logging Frameworks",
  "Messaging and Distributed Systems",
  "GUI Development",
  "Mobile Development",
  "Security and Authentication",
  "Performance and Monitoring",
  "Utility and Productivity Libraries",
];

export const JAVA_ECOSYSTEM_INVENTORY = [
  // 1. Backend Development Frameworks
  jItem("Backend Development Frameworks", "Spring Framework", "java-eco-spring-framework", "Framework", "Java 17+ / JVM", "https://docs.spring.io/spring-framework/reference/", "Core IoC container, dependency injection, AOP, transactions, and Web MVC foundation."),
  jItem("Backend Development Frameworks", "Spring Boot", "java-eco-spring-boot", "Framework", "Java 17+ / JVM", "https://docs.spring.io/spring-boot/index.html", "Opinionated framework for production-ready Spring apps with auto-configuration and embedded servers."),
  jItem("Backend Development Frameworks", "Spring MVC", "java-eco-spring-mvc", "Framework", "Java 17+ / Servlet", "https://docs.spring.io/spring-framework/reference/web/webmvc.html", "Model-View-Controller and REST web framework built on the Servlet API and DispatcherServlet."),
  jItem("Backend Development Frameworks", "Spring Data JPA", "java-eco-spring-data-jpa", "Library", "Java 17+ / JVM", "https://docs.spring.io/spring-data/jpa/reference/", "Repository abstraction over JPA/Hibernate eliminating boilerplate data-access code."),
  jItem("Backend Development Frameworks", "Spring Cloud", "java-eco-spring-cloud", "Framework", "Java 17+ / JVM", "https://docs.spring.io/spring-cloud/reference/", "Distributed systems toolkit for config management, service discovery, and circuit breakers."),
  jItem("Backend Development Frameworks", "Jakarta EE", "java-eco-jakarta-ee", "API", "Java 11/17+ / App Servers", "https://jakarta.ee/specifications/", "Enterprise Java specifications (CDI, JAX-RS, JPA, Bean Validation)."),
  jItem("Backend Development Frameworks", "Quarkus", "java-eco-quarkus", "Framework", "Java 17+ / GraalVM", "https://quarkus.io/guides/", "Kubernetes-native Java framework designed for fast startup and GraalVM native images."),
  jItem("Backend Development Frameworks", "Micronaut", "java-eco-micronaut", "Framework", "Java 17+ / GraalVM", "https://docs.micronaut.io/latest/guide/", "Compile-time DI and AOP framework for microservices and serverless Java."),
  jItem("Backend Development Frameworks", "Dropwizard", "java-eco-dropwizard", "Framework", "Java 11+ / JVM", "https://www.dropwizard.io/en/stable/", "Lightweight REST framework bundling Jetty, Jersey, Jackson, and Metrics."),
  jItem("Backend Development Frameworks", "Vert.x", "java-eco-vertx", "Framework", "Java 11+ / JVM", "https://vertx.io/docs/", "Event-driven, non-blocking reactive toolkit on the JVM."),

  // 2. ORM and Database Libraries
  jItem("ORM and Database Libraries", "Hibernate ORM", "java-eco-hibernate", "ORM", "Java 11/17+ / JVM", "https://hibernate.org/orm/documentation/", "Industry-standard Object-Relational Mapping framework and JPA implementation."),
  jItem("ORM and Database Libraries", "JDBC", "java-eco-jdbc", "API", "Java SE (Stdlib)", "https://docs.oracle.com/javase/tutorial/jdbc/", "Core Java Database Connectivity API for SQL execution and transactions."),
  jItem("ORM and Database Libraries", "MyBatis", "java-eco-mybatis", "Library", "Java 8+ / JVM", "https://mybatis.org/mybatis-3/", "SQL-mapper persistence framework giving full control over custom SQL queries."),
  jItem("ORM and Database Libraries", "jOOQ", "java-eco-jooq", "Library", "Java 17+ / JVM", "https://www.jooq.org/doc/latest/manual/", "Type-safe fluent SQL DSL generated directly from your database schema."),
  jItem("ORM and Database Libraries", "EclipseLink", "java-eco-eclipselink", "ORM", "Java 11+ / JVM", "https://eclipse.dev/eclipselink/documentation/", "Reference JPA implementation supporting relational, XML, and NoSQL persistence."),
  jItem("ORM and Database Libraries", "HikariCP", "java-eco-hikaricp", "Library", "Java 11+ / JVM", "https://github.com/brettwooldridge/HikariCP", "High-performance, zero-overhead JDBC connection pool (default in Spring Boot)."),
  jItem("ORM and Database Libraries", "Flyway", "java-eco-flyway", "Development Tool", "JVM & CLI", "https://documentation.red-gate.com/fd", "Version-controlled SQL schema migration tool."),
  jItem("ORM and Database Libraries", "Liquibase", "java-eco-liquibase", "Development Tool", "JVM & CLI", "https://docs.liquibase.com/", "Schema change tracking and database migrations via SQL, YAML, XML, or JSON."),

  // 3. API Development and Networking
  jItem("API Development and Networking", "Spring Web", "java-eco-spring-web", "Library", "Java 17+ / JVM", "https://docs.spring.io/spring-framework/reference/web.html", "Core HTTP, RestClient, WebClient, and servlet/reactive integration in Spring."),
  jItem("API Development and Networking", "Jersey", "java-eco-jersey", "Framework", "Java 11+ / JVM", "https://eclipse-ee4j.github.io/jersey/", "Reference implementation of Jakarta RESTful Web Services (JAX-RS)."),
  jItem("API Development and Networking", "RESTEasy", "java-eco-resteasy", "Framework", "Java 11+ / JVM", "https://resteasy.dev/docs/", "Jakarta REST implementation maintained by JBoss/Red Hat."),
  jItem("API Development and Networking", "Retrofit", "java-eco-retrofit", "Library", "JVM & Android", "https://square.github.io/retrofit/", "Type-safe declarative HTTP/REST client for Java and Android."),
  jItem("API Development and Networking", "OkHttp", "java-eco-okhttp", "Library", "JVM & Android", "https://square.github.io/okhttp/", "Modern HTTP/2 client with connection pooling and response caching."),
  jItem("API Development and Networking", "Apache HttpComponents", "java-eco-httpcomponents", "Library", "Java 8+ / JVM", "https://hc.apache.org/httpcomponents-client-5.3.x/", "Low-level HTTP/1.1 and HTTP/2 client toolkit for Java."),
  jItem("API Development and Networking", "gRPC Java", "java-eco-grpc-java", "Framework", "JVM & Android", "https://grpc.io/docs/languages/java/", "High-performance RPC framework using Protocol Buffers over HTTP/2."),
  jItem("API Development and Networking", "Java WebSocket API", "java-eco-websocket", "API", "Jakarta EE / Java 11+", "https://jakarta.ee/specifications/websocket/", "Standard full-duplex WebSocket API for real-time Java servers and clients."),
  jItem("API Development and Networking", "Jackson", "java-eco-jackson", "Library", "Java 8+ / JVM", "https://github.com/FasterXML/jackson-docs", "Standard high-speed JSON/YAML serialization and deserialization library."),
  jItem("API Development and Networking", "Gson", "java-eco-gson", "Library", "Java 7+ / JVM & Android", "https://github.com/google/gson/blob/main/UserGuide.md", "Lightweight Google library for converting Java objects to JSON and back."),

  // 4. Testing Frameworks
  jItem("Testing Frameworks", "JUnit 5", "java-eco-junit", "Testing Framework", "Java 8+ / JVM", "https://junit.org/junit5/docs/current/user-guide/", "Modern Java unit testing framework (Jupiter) with parameterized and nested tests."),
  jItem("Testing Frameworks", "Mockito", "java-eco-mockito", "Testing Framework", "Java 11+ / JVM", "https://javadoc.io/doc/org.mockito/mockito-core/latest/org/mockito/Mockito.html", "Mocking framework for isolating services and verifying interactions."),
  jItem("Testing Frameworks", "TestNG", "java-eco-testng", "Testing Framework", "Java 8+ / JVM", "https://testng.org/", "Testing framework supporting data-driven suites and parallel test execution."),
  jItem("Testing Frameworks", "AssertJ", "java-eco-assertj", "Library", "Java 8+ / JVM", "https://assertj.github.io/doc/", "Fluent, readable assertion library for JUnit and TestNG tests."),
  jItem("Testing Frameworks", "Hamcrest", "java-eco-hamcrest", "Library", "Java 8+ / JVM", "https://hamcrest.org/JavaHamcrest/", "Composable matcher library for declarative test assertions."),
  jItem("Testing Frameworks", "REST Assured", "java-eco-rest-assured", "Testing Framework", "Java 8+ / JVM", "https://rest-assured.io/", "Fluent Java DSL for testing and validating REST APIs."),
  jItem("Testing Frameworks", "WireMock", "java-eco-wiremock", "Testing Tool", "Java 11+ / Docker", "https://wiremock.org/docs/", "HTTP mock server for stubbing external APIs during integration testing."),
  jItem("Testing Frameworks", "Selenium", "java-eco-selenium-java", "Testing Tool", "Cross-platform Browsers", "https://www.selenium.dev/documentation/", "Browser automation and E2E UI testing bindings for Java."),
  jItem("Testing Frameworks", "Testcontainers", "java-eco-testcontainers", "Testing Tool", "Java + Docker", "https://java.testcontainers.org/", "Spin up real Dockerized PostgreSQL, Kafka, or Redis instances in JUnit tests."),
  jItem("Testing Frameworks", "Cucumber", "java-eco-cucumber", "Testing Framework", "Java 8+ / JVM", "https://cucumber.io/docs/cucumber/", "Behavior-Driven Development (BDD) testing tool using Gherkin syntax."),

  // 5. Build and Dependency Management
  jItem("Build and Dependency Management", "Apache Maven", "java-eco-maven", "Build Tool", "Cross-platform", "https://maven.apache.org/guides/", "Declarative pom.xml build lifecycle and dependency management tool."),
  jItem("Build and Dependency Management", "Gradle", "java-eco-gradle", "Build Tool", "Cross-platform", "https://docs.gradle.org/current/userguide/userguide.html", "Incremental build automation tool using Groovy/Kotlin DSL."),
  jItem("Build and Dependency Management", "Apache Ant", "java-eco-ant", "Build Tool", "Cross-platform (Legacy)", "https://ant.apache.org/manual/", "Legacy imperative XML build tool; use Maven or Gradle for modern Java projects."),

  // 6. Logging Frameworks
  jItem("Logging Frameworks", "SLF4J", "java-eco-slf4j", "API", "Java 8+ / JVM", "https://www.slf4j.org/manual.html", "Simple Logging Facade for Java decoupling code from logging implementations."),
  jItem("Logging Frameworks", "Logback", "java-eco-logback", "Library", "Java 11+ / JVM", "https://logback.qos.ch/documentation.html", "Native SLF4J logging backend used as default in Spring Boot."),
  jItem("Logging Frameworks", "Log4j2", "java-eco-log4j2", "Library", "Java 8+ / JVM", "https://logging.apache.org/log4j/2.x/", "High-throughput asynchronous logging library with LMAX Disruptor support."),
  jItem("Logging Frameworks", "Java Util Logging", "java-eco-jul", "API", "Java SE (Stdlib - Legacy)", "https://docs.oracle.com/en/java/javase/17/core/java-logging-overview.html", "Built-in JDK logging API; SLF4J + Logback/Log4j2 are preferred in production."),

  // 7. Messaging and Distributed Systems
  jItem("Messaging and Distributed Systems", "Apache Kafka", "java-eco-kafka-java", "SDK", "Java 11+ / JVM", "https://kafka.apache.org/documentation/", "Distributed event streaming Producer, Consumer, and Kafka Streams Java SDK."),
  jItem("Messaging and Distributed Systems", "RabbitMQ Java Client", "java-eco-rabbitmq-java", "Library", "Java 8+ / JVM", "https://www.rabbitmq.com/client-libraries/java-api-guide", "Official AMQP 0-9-1 Java client for reliable message queuing."),
  jItem("Messaging and Distributed Systems", "Spring AMQP", "java-eco-spring-amqp", "Library", "Java 17+ / JVM", "https://docs.spring.io/spring-amqp/reference/", "Spring abstractions (RabbitTemplate, @RabbitListener) for AMQP messaging."),
  jItem("Messaging and Distributed Systems", "Spring Cloud Stream", "java-eco-spring-cloud-stream", "Framework", "Java 17+ / JVM", "https://docs.spring.io/spring-cloud-stream/reference/", "Event-driven microservice framework binding Kafka and RabbitMQ."),
  jItem("Messaging and Distributed Systems", "Apache ActiveMQ", "java-eco-activemq", "SDK", "Java 11+ / JMS", "https://activemq.apache.org/components/artemis/documentation/", "Open-source JMS-compliant message broker and Java client."),

  // 8. GUI Development
  jItem("GUI Development", "JavaFX", "java-eco-javafx", "UI Toolkit", "Windows, Linux, macOS", "https://openjfx.io/", "Modern Java desktop UI toolkit with FXML, CSS, and hardware acceleration."),
  jItem("GUI Development", "Swing", "java-eco-swing", "UI Toolkit", "JVM (Legacy)", "https://docs.oracle.com/javase/tutorial/uiswing/", "Classic JDK desktop GUI toolkit; JavaFX is recommended for new desktop UIs."),
  jItem("GUI Development", "SWT", "java-eco-swt", "UI Toolkit", "Windows, Linux, macOS", "https://eclipse.dev/swt/", "Native OS widget toolkit for Java (powers Eclipse IDE)."),

  // 9. Mobile Development
  jItem("Mobile Development", "Android SDK", "java-eco-android-sdk", "SDK", "Android", "https://developer.android.com/docs", "Core Android platform SDK, APIs, and build tools."),
  jItem("Mobile Development", "Android Jetpack", "java-eco-jetpack", "Library", "Android", "https://developer.android.com/jetpack", "Suite of Android architecture and UI libraries."),
  jItem("Mobile Development", "AndroidX", "java-eco-androidx", "Library", "Android", "https://developer.android.com/jetpack/androidx", "Modern backward-compatible Android support libraries replacing legacy Support Library."),
  jItem("Mobile Development", "Room", "java-eco-room", "ORM", "Android", "https://developer.android.com/training/data-storage/room", "Compile-time verified SQLite ORM for Android."),
  jItem("Mobile Development", "WorkManager", "java-eco-workmanager", "Library", "Android", "https://developer.android.com/topic/libraries/architecture/workmanager", "Guaranteed deferrable background job scheduler for Android."),
  jItem("Mobile Development", "Navigation Component", "java-eco-android-nav", "Library", "Android", "https://developer.android.com/guide/navigation", "Type-safe fragment and destination navigation framework for Android."),

  // 10. Security and Authentication
  jItem("Security and Authentication", "Spring Security", "java-eco-spring-security", "Framework", "Java 17+ / JVM", "https://docs.spring.io/spring-security/reference/", "Comprehensive authentication, authorization, OAuth2, and CSRF protection."),
  jItem("Security and Authentication", "OAuth 2.0", "java-eco-oauth2", "API", "Spring / Jakarta / Web", "https://oauth.net/2/", "Industry-standard delegated authorization protocol for APIs and microservices."),
  jItem("Security and Authentication", "OpenID Connect", "java-eco-oidc", "API", "Spring / Identity Providers", "https://openid.net/developers/how-connect-works/", "Identity layer on top of OAuth 2.0 providing ID tokens and SSO."),
  jItem("Security and Authentication", "JWT Libraries (JJWT / Nimbus)", "java-eco-jwt", "Library", "Java 8+ / JVM", "https://github.com/jwtk/jjwt", "Signing, verifying, and parsing JSON Web Tokens securely in Java."),
  jItem("Security and Authentication", "Bouncy Castle", "java-eco-bouncycastle", "Library", "Java 8+ / JVM", "https://www.bouncycastle.org/documentation.html", "Cryptographic provider implementing TLS, AES, RSA, Ed25519, and PKI."),
  jItem("Security and Authentication", "Keycloak Java Integration", "java-eco-keycloak", "SDK", "JVM & Spring Boot", "https://www.keycloak.org/documentation", "Open-source IAM and SSO integration with Spring Security OAuth2 Resource Server."),

  // 11. Performance and Monitoring
  jItem("Performance and Monitoring", "Micrometer", "java-eco-micrometer", "Library", "Java 8+ / JVM", "https://docs.micrometer.io/micrometer/reference/", "Vendor-neutral observability facade for metrics (used by Spring Boot Actuator)."),
  jItem("Performance and Monitoring", "Prometheus Java Client", "java-eco-prometheus-java", "Library", "Java 8+ / JVM", "https://prometheus.github.io/client_java/", "Official Java metrics instrumentation library exposing /metrics for Prometheus."),
  jItem("Performance and Monitoring", "OpenTelemetry Java", "java-eco-otel-java", "SDK", "Java 8+ / JVM", "https://opentelemetry.io/docs/languages/java/", "Standard distributed tracing, metrics, and log correlation SDK for Java."),
  jItem("Performance and Monitoring", "JMH", "java-eco-jmh", "Testing Tool", "Java 8+ / OpenJDK", "https://github.com/openjdk/jmh", "Java Microbenchmark Harness for accurate JVM performance benchmarking."),
  jItem("Performance and Monitoring", "VisualVM", "java-eco-visualvm", "Development Tool", "JVM (Desktop)", "https://visualvm.github.io/", "Visual tool for monitoring heap dumps, threads, CPU, and GC behavior."),
  jItem("Performance and Monitoring", "Java Flight Recorder", "java-eco-jfr", "Development Tool", "JDK 11+ (Built-in)", "https://docs.oracle.com/en/java/javase/17/jfapi/", "Low-overhead production profiling and diagnostics engine built into the JDK."),
  jItem("Performance and Monitoring", "Java Mission Control", "java-eco-jmc", "Development Tool", "JDK 11+ (Desktop)", "https://openjdk.org/projects/jmc/", "GUI analyzer for inspecting Java Flight Recorder (.jfr) recordings."),
  jItem("Performance and Monitoring", "async-profiler", "java-eco-async-profiler", "Development Tool", "Linux / macOS", "https://github.com/async-profiler/async-profiler", "Low-overhead sampling CPU and allocation profiler generating flamegraphs."),

  // 12. Utility and Productivity Libraries
  jItem("Utility and Productivity Libraries", "Lombok", "java-eco-lombok", "Library", "Java 8+ / Compile-time", "https://projectlombok.org/features/", "Annotation processor generating getters, builders, constructors, and @Slf4j."),
  jItem("Utility and Productivity Libraries", "Guava", "java-eco-guava", "Library", "Java 8+ / JVM", "https://github.com/google/guava/wiki", "Google core Java libraries for immutable collections, caching, and utilities."),
  jItem("Utility and Productivity Libraries", "Apache Commons", "java-eco-commons", "Library", "Java 8+ / JVM", "https://commons.apache.org/", "Reusable Java components (Commons Lang, IO, Collections, Codec)."),
  jItem("Utility and Productivity Libraries", "Apache POI", "java-eco-poi", "Library", "Java 8+ / JVM", "https://poi.apache.org/components/", "Java API for reading and writing Microsoft Excel (.xlsx) and Word (.docx) files."),
  jItem("Utility and Productivity Libraries", "MapStruct", "java-eco-mapstruct", "Library", "Java 8+ / Compile-time", "https://mapstruct.org/documentation/stable/reference/html/", "Type-safe compile-time code generator for mapping between Java DTOs and Entities."),
  jItem("Utility and Productivity Libraries", "Caffeine Cache", "java-eco-caffeine", "Library", "Java 11+ / JVM", "https://github.com/ben-manes/caffeine/wiki", "High-performance near-optimal in-memory caching library for Java."),
  jItem("Utility and Productivity Libraries", "Vavr", "java-eco-vavr", "Library", "Java 8+ / JVM", "https://docs.vavr.io/", "Functional programming library bringing immutable collections, Try, and Either to Java."),
  jItem("Utility and Productivity Libraries", "Project Reactor", "java-eco-reactor", "Library", "Java 8+ / JVM", "https://projectreactor.io/docs/core/release/reference/", "Reactive Streams non-blocking library (Mono/Flux) powering Spring WebFlux."),
  jItem("Utility and Productivity Libraries", "RxJava", "java-eco-rxjava", "Library", "Java 8+ & Android", "https://github.com/ReactiveX/RxJava/wiki", "Reactive Extensions for composing asynchronous and event-based Java programs."),
];

export const JAVA_PRIORITY_CURRICULA = {
  "java-eco-spring-framework": [
    {
      sequence: 1,
      title: "Beginner: Introduction & Inversion of Control (IoC)",
      description: "Understand tight coupling, Dependency Injection, ApplicationContext, and Bean lifecycle.",
      modules: [
        {
          sequence: 1,
          title: "IoC Container & Dependency Injection",
          difficulty: "Beginner",
          topics: [
            {
              title: "What is Dependency Injection & Why Tight Coupling Fails",
              slug: "spring-di-tight-coupling",
              difficulty: "Beginner",
              estimatedMinutes: 40,
              theory:
                "Without DI, a Service instantiates its own Repository (`new MySqlRepo()`), making unit testing and swapping databases impossible without editing source code. With Constructor Injection, Spring's ApplicationContext creates the Repository bean and passes it into the Service constructor at startup.",
              code: '// Tightly Coupled (Avoid):\nclass OrderService {\n  private final MySqlRepo repo = new MySqlRepo();\n}\n\n// Constructor Injection (Preferred):\n@Service\nclass OrderService {\n  private final OrderRepo repo;\n  public OrderService(OrderRepo repo) { this.repo = repo; }\n}',
              dryRun:
                "1. ApplicationContext scans @Repository and @Service. 2. Creates OrderRepo bean first. 3. Calls new OrderService(orderRepoBean) and registers it in the IoC container.",
              commonMistakes: [
                "Using field injection (@Autowired private Repo repo) which hides dependencies and makes unit testing harder.",
                "Creating circular dependencies (ServiceA -> ServiceB -> ServiceA).",
              ],
            },
            {
              title: "Java-Based Configuration (@Configuration, @Bean, @ComponentScan)",
              slug: "spring-java-config",
              difficulty: "Beginner",
              estimatedMinutes: 35,
              theory:
                "Use @Configuration classes with @Bean methods to register third-party objects (like DataSource or ObjectMapper), and @Component/@Service/@Repository with @ComponentScan for your own classes.",
              code: '@Configuration\npublic class AppConfig {\n  @Bean\n  public ObjectMapper objectMapper() {\n    return new ObjectMapper();\n  }\n}',
              dryRun: "Spring processes @Configuration via CGLIB proxy so repeated calls to @Bean methods return the same singleton bean.",
              commonMistakes: ["Returning new instances manually instead of letting Spring manage singleton scope."],
            },
          ],
        },
      ],
    },
    {
      sequence: 2,
      title: "Intermediate: Bean Scopes, Profiles & AOP",
      description: "Master bean scopes, BeanPostProcessor, and Aspect-Oriented Programming.",
      modules: [
        {
          sequence: 1,
          title: "Spring Core Internals & AOP",
          difficulty: "Intermediate",
          topics: [
            {
              title: "Bean Scopes, Lifecycle & Aspect-Oriented Programming (AOP)",
              slug: "spring-scopes-aop",
              difficulty: "Intermediate",
              estimatedMinutes: 45,
              theory:
                "Default bean scope is `singleton` (one per ApplicationContext). AOP separates cross-cutting concerns (logging, timing, transactions) using dynamic proxies around target beans.",
              code: '@Aspect\n@Component\npublic class TimingAspect {\n  @Around("@annotation(LogTime)")\n  public Object measure(ProceedingJoinPoint pjp) throws Throwable {\n    long start = System.nanoTime();\n    Object out = pjp.proceed();\n    System.out.println(pjp.getSignature() + " took " + (System.nanoTime() - start));\n    return out;\n  }\n}',
              dryRun: "Caller invokes proxy -> @Around runs start timer -> pjp.proceed() executes real method -> logs elapsed time.",
              commonMistakes: ["Self-invocation (`this.method()`) inside the same bean bypasses the Spring AOP proxy."],
            },
          ],
        },
      ],
    },
    {
      sequence: 3,
      title: "Advanced: Declarative Transactions & Architecture",
      description: "Understand PlatformTransactionManager, propagation, and isolation levels.",
      modules: [
        {
          sequence: 1,
          title: "Transaction Management Internals",
          difficulty: "Advanced",
          topics: [
            {
              title: "@Transactional, Propagation & Isolation Levels",
              slug: "spring-transactions-internals",
              difficulty: "Advanced",
              estimatedMinutes: 50,
              theory:
                "@Transactional wraps methods in a proxy using PlatformTransactionManager. By default it rolls back on unchecked (RuntimeException) errors, not checked exceptions.",
              code: '@Service\npublic class TransferService {\n  @Transactional(rollbackFor = Exception.class)\n  public void transfer(long from, long to, BigDecimal amt) {\n    debit(from, amt);\n    credit(to, amt);\n  }\n}',
              dryRun: "Proxy opens DB transaction -> debit + credit execute -> if any exception occurs, rolls back both; otherwise commits.",
              commonMistakes: ["Annotating private methods with @Transactional (Spring AOP proxies cannot intercept private methods)."],
            },
          ],
        },
      ],
    },
  ],

  "java-eco-spring-boot": [
    {
      sequence: 1,
      title: "Beginner: Auto-Configuration & REST API Development",
      description: "Bootstrap a Spring Boot app and build clean REST endpoints.",
      modules: [
        {
          sequence: 1,
          title: "Spring Boot Startup & @RestController",
          difficulty: "Beginner",
          topics: [
            {
              title: "Auto-Configuration, Starters & First @RestController",
              slug: "spring-boot-rest-controller",
              difficulty: "Beginner",
              estimatedMinutes: 40,
              theory:
                "Spring Boot eliminates boilerplate configuration via @SpringBootApplication (@Configuration + @EnableAutoConfiguration + @ComponentScan) and starter POMs (spring-boot-starter-web).",
              code: '@SpringBootApplication\n@RestController\n@RequestMapping("/api/students")\npublic class StudentApp {\n  public static void main(String[] args) {\n    SpringApplication.run(StudentApp.class, args);\n  }\n  @GetMapping("/{id}")\n  public ResponseEntity<Map<String, Object>> get(@PathVariable Long id) {\n    return ResponseEntity.ok(Map.of("id", id, "status", "ACTIVE"));\n  }\n}',
              dryRun: "GET /api/students/10 -> DispatcherServlet routes to get(10L) -> ResponseEntity returns HTTP 200 JSON.",
              commonMistakes: ["Putting controllers outside the root package of @SpringBootApplication."],
            },
          ],
        },
      ],
    },
    {
      sequence: 2,
      title: "Intermediate: Layered Architecture, JPA & Actuator",
      description: "Controller -> Service -> Repository, DTOs, Validation, and Global Exception Handling.",
      modules: [
        {
          sequence: 1,
          title: "DTOs, Bean Validation & @RestControllerAdvice",
          difficulty: "Intermediate",
          topics: [
            {
              title: "DTO Pattern, @Valid & Global Exception Handling",
              slug: "spring-boot-validation-advice",
              difficulty: "Intermediate",
              estimatedMinutes: 45,
              theory:
                "Never expose JPA @Entity classes directly in REST controllers. Accept validated Request DTOs with @Valid and handle errors centrally with @RestControllerAdvice.",
              code: '@RestControllerAdvice\npublic class GlobalErrors {\n  @ExceptionHandler(MethodArgumentNotValidException.class)\n  public ResponseEntity<Map<String, String>> handleInvalid(MethodArgumentNotValidException ex) {\n    return ResponseEntity.badRequest().body(Map.of("error", "Invalid request payload"));\n  }\n}',
              dryRun: "Invalid JSON -> @Valid triggers MethodArgumentNotValidException -> @RestControllerAdvice returns HTTP 400 JSON.",
              commonMistakes: ["Returning stack traces to API clients in production."],
            },
          ],
        },
      ],
    },
    {
      sequence: 3,
      title: "Advanced: Caching, Async & Production Readiness",
      description: "Profiles, Actuator health checks, async processing, and graceful shutdown.",
      modules: [
        {
          sequence: 1,
          title: "Production Spring Boot Architecture",
          difficulty: "Advanced",
          topics: [
            {
              title: "Actuator, Profiles, @Async & Graceful Shutdown",
              slug: "spring-boot-production-arch",
              difficulty: "Advanced",
              estimatedMinutes: 50,
              theory:
                "Enable `server.shutdown=graceful` so in-flight HTTP requests finish before container termination, expose `/actuator/health` for Kubernetes readiness probes, and isolate environments using `application-prod.yml`.",
              code: "# application.yml\nserver:\n  shutdown: graceful\nspring:\n  lifecycle:\n    timeout-per-shutdown-phase: 30s\nmanagement:\n  endpoints:\n    web:\n      exposure:\n        include: health,info,metrics",
              dryRun: "SIGTERM received -> Tomcat stops accepting new requests -> completes active requests up to 30s -> exits cleanly.",
              commonMistakes: ["Leaving all Actuator endpoints (env, heapdump) publicly exposed without Spring Security."],
            },
          ],
        },
      ],
    },
  ],
};
