import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  Code2,
  ExternalLink,
  Search,
  X,
  XCircle,
} from "lucide-react";
import {
  fetchLanguageEcosystem,
  fetchLanguageTopicDetail,
  fetchProgrammingLanguageDetail,
} from "../services/api";

export default function LanguageDetailPage() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedPhases, setExpandedPhases] = useState({ 0: true });
  const [expandedModules, setExpandedModules] = useState({ "0-0": true });
  const [searchQuery, setSearchQuery] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("All");
  const [completedTopics, setCompletedTopics] = useState({});
  const [sectionTab, setSectionTab] = useState("curriculum"); // "curriculum" | "ecosystem"
  const [ecosystem, setEcosystem] = useState({ categories: [], technologies: [] });
  const [ecoCategory, setEcoCategory] = useState("");

  // Modal state for lazy-loaded Lesson / Code / Quiz
  const [modalTopic, setModalTopic] = useState(null);
  const [modalDetail, setModalDetail] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalMode, setModalMode] = useState("lesson"); // "lesson" | "code" | "quiz"
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError("");
    setSectionTab("curriculum");
    setEcoCategory("");
    Promise.all([
      fetchProgrammingLanguageDetail(slug),
      fetchLanguageEcosystem(slug).catch(() => ({ categories: [], technologies: [] })),
    ])
      .then(([res, eco]) => {
        setData(res);
        setEcosystem(eco || { categories: [], technologies: [] });
        setExpandedPhases({ 0: true });
        setExpandedModules({ "0-0": true });
      })
      .catch((err) => setError(err?.response?.data?.message || err.message || "Language not found."))
      .finally(() => setLoading(false));
  }, [slug]);

  const toggleTopicDone = (topicSlug) => {
    setCompletedTopics((prev) => ({ ...prev, [topicSlug]: !prev[topicSlug] }));
  };

  const openTopicModal = async (topic, mode) => {
    setModalTopic(topic);
    setModalDetail(null);
    setModalMode(mode);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setModalLoading(true);
    try {
      const detail = await fetchLanguageTopicDetail(slug, topic.slug);
      setModalDetail(detail);
    } catch {
      setModalDetail(null);
    } finally {
      setModalLoading(false);
    }
  };

  if (loading) {
    return <div className="h-64 rounded-2xl border border-[#23252A] bg-[#17191C] animate-pulse" />;
  }

  if (error || !data?.language) {
    return (
      <div className="rounded-2xl border border-[#23252A] bg-[#17191C] p-8 text-center space-y-3 text-[#F3F4F6]">
        <p className="text-sm font-semibold text-white">{error || "Language not found."}</p>
        <Link to="/languages" className="inline-flex items-center gap-1 text-xs text-[#D4A853]">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Programming Languages
        </Link>
      </div>
    );
  }

  const { language, phases = [] } = data;

  // Compute tier stats (Beginner / Intermediate / Advanced)
  const tierStats = {
    Beginner: { done: 0, total: 0 },
    Intermediate: { done: 0, total: 0 },
    Advanced: { done: 0, total: 0 },
  };
  let totalTopics = 0;
  let doneTopics = 0;

  phases.forEach((p) => {
    (p.modules || []).forEach((m) => {
      (m.topics || []).forEach((t) => {
        const tier = tierStats[t.difficulty] ? t.difficulty : "Beginner";
        tierStats[tier].total += 1;
        totalTopics += 1;
        if (completedTopics[t.slug]) {
          tierStats[tier].done += 1;
          doneTopics += 1;
        }
      });
    });
  });

  const pctOf = (d, tot) => (tot > 0 ? Math.round((d / tot) * 100) : 0);
  const overallPct = pctOf(doneTopics, totalTopics);
  const qLower = searchQuery.trim().toLowerCase();

  return (
    <div className="space-y-5 text-[#F3F4F6]">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-[#8E929B]">
          <Link to="/roadmap" className="hover:text-white transition">A2Z Career Sheet</Link>
          <span>/</span>
          <Link to="/languages" className="hover:text-white transition">Languages</Link>
          <span>/</span>
          <span className="text-white font-semibold">{language.name} A2Z Sheet</span>
        </div>

        {language.officialDocsUrl && (
          <a
            href={language.officialDocsUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#26282C] bg-[#17191C] px-3 py-1 text-[11px] font-medium text-[#D1D5DB] hover:border-[#3A3D45]"
          >
            Official Docs <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>

      {/* Hero: Left Title/Desc + Right Overall Progress & Beginner/Intermediate/Advanced */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 rounded-2xl border border-[#23252A] bg-[#17191C] p-6">
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl border border-[#2F3238] bg-[#111214] flex items-center justify-center font-mono text-xs font-extrabold text-[#D4A853]">
              {language.shortCode}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {language.name} A2Z Sheet
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-[#9CA3AF] leading-relaxed max-w-2xl">
            {language.description}
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[#8E929B]">
            <span>{phases.length} Phases</span>
            <span>•</span>
            <span>{totalTopics} Topics</span>
            <span>•</span>
            <span>~{language.estimatedHours} hours</span>
          </div>
        </div>

        {/* Right Overall Progress Box */}
        <div className="lg:col-span-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
            <span>Overall Progress</span>
            <span className="font-mono-num text-[#D4A853] font-semibold">{overallPct}%</span>
          </div>
          <div className="rounded-2xl border border-[#23252A] bg-[#141518] p-5 space-y-4">
            <div className="flex items-center gap-4">
              <div className="shrink-0">
                <span className="font-mono-num text-3xl font-extrabold text-white">{doneTopics}</span>
                <span className="font-mono-num text-sm text-[#8E929B]"> / {totalTopics}</span>
              </div>
              <div className="flex-1 h-2 rounded-full bg-[#26282C] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#2563EB] transition-all duration-300"
                  style={{ width: `${overallPct}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-1">
              {[
                { key: "Beginner", color: "bg-[#22C55E]" },
                { key: "Intermediate", color: "bg-[#EAB308]" },
                { key: "Advanced", color: "bg-[#EF4444]" },
              ].map((tier) => (
                <div key={tier.key} className="space-y-1.5">
                  <p className="font-mono-num text-xs font-semibold text-[#E5E7EB]">
                    {tierStats[tier.key].done}{" "}
                    <span className="text-[#6B7280] font-normal">/ {tierStats[tier.key].total}</span>
                  </p>
                  <div className="h-1.5 rounded-full bg-[#26282C] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${tier.color}`}
                      style={{
                        width: `${pctOf(tierStats[tier.key].done, tierStats[tier.key].total)}%`,
                      }}
                    />
                  </div>
                  <p className="text-[10px] text-[#8E929B]">{tier.key}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Ecosystem Switcher (e.g., C Libraries, APIs, SDKs, Build & Debug Tools) */}
      {ecosystem.technologies?.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#23252A] bg-[#17191C] px-4 py-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSectionTab("curriculum")}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition ${
                sectionTab === "curriculum"
                  ? "bg-[#26282C] text-white border border-[#3F4451]"
                  : "border border-[#23252A] bg-[#111214] text-[#9CA3AF] hover:text-white"
              }`}
            >
              {language.name} Core Curriculum
            </button>
            <button
              type="button"
              onClick={() => setSectionTab("ecosystem")}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition ${
                sectionTab === "ecosystem"
                  ? "bg-[#26282C] text-white border border-[#3F4451]"
                  : "border border-[#23252A] bg-[#111214] text-[#9CA3AF] hover:text-white"
              }`}
            >
              {language.name} Ecosystem, Libraries &amp; Tools ({ecosystem.technologies.length})
            </button>
          </div>
          <span className="text-[11px] text-[#8E929B]">
            Libraries, APIs, SDKs, Build Systems &amp; Debugging Tools
          </span>
        </div>
      )}

      {sectionTab === "ecosystem" && ecosystem.technologies?.length > 0 ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5 rounded-2xl border border-[#23252A] bg-[#17191C] p-3.5">
            <button
              type="button"
              onClick={() => setEcoCategory("")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                ecoCategory === ""
                  ? "bg-[#26282C] text-white border border-[#3F4451]"
                  : "border border-[#23252A] bg-[#111214] text-[#9CA3AF]"
              }`}
            >
              All Categories
            </button>
            {(ecosystem.categories || []).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setEcoCategory(cat)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  ecoCategory === cat
                    ? "bg-[#26282C] text-white border border-[#3F4451]"
                    : "border border-[#23252A] bg-[#111214] text-[#9CA3AF] hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {ecosystem.technologies
              .filter((tech) => !ecoCategory || tech.ecosystemCategory === ecoCategory)
              .map((tech) => (
                <div
                  key={tech.slug}
                  className="rounded-2xl border border-[#23252A] bg-[#17191C] p-5 flex flex-col justify-between gap-4 hover:border-[#3A3E46] transition"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-white">{tech.name}</h3>
                      <span className="rounded-md border border-[#2F3238] bg-[#111214] px-2 py-0.5 text-[10px] font-semibold text-[#D4A853]">
                        {tech.entityType}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#8E929B]">{tech.ecosystemCategory}</p>
                    <p className="text-xs text-[#9CA3AF] leading-relaxed">{tech.description}</p>
                    <p className="text-[10px] text-[#6B7280]">Platforms: {tech.platformSupport}</p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#23252A]">
                    {tech.officialDocsUrl && (
                      <a
                        href={tech.officialDocsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-[#8E929B] hover:text-white"
                      >
                        Docs <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    <Link
                      to={`/languages/${slug}/ecosystem/${tech.slug}`}
                      className="rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Open Track →
                    </Link>
                  </div>
                </div>
              ))}
          </div>
        </div>
      ) : (
        <>
      {/* Search + Difficulty Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#23252A] bg-[#17191C] p-3.5">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-2.5" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search ${language.name} topics, subtopics, or problems...`}
            className="w-full rounded-xl border border-[#26282C] bg-[#111214] pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-[#3F4451]"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["All", "Beginner", "Intermediate", "Advanced"].map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setDifficultyFilter(lvl)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer transition ${
                difficultyFilter === lvl
                  ? "bg-[#26282C] text-white border border-[#3F4451]"
                  : "border border-[#23252A] bg-[#111214] text-[#9CA3AF] hover:text-white"
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Full-Width Phase -> Module -> Topic Table */}
      <div className="space-y-3">
        {phases.map((phase, pIdx) => {
          const pOpen = !!expandedPhases[pIdx];
          return (
            <div key={phase.sequence || pIdx} className="rounded-2xl border border-[#23252A] bg-[#17191C] overflow-hidden">
              <button
                type="button"
                onClick={() => setExpandedPhases((prev) => ({ ...prev, [pIdx]: !prev[pIdx] }))}
                className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#1B1D21] cursor-pointer"
              >
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-white">{phase.title}</h2>
                  <p className="text-[11px] text-[#8E929B] mt-0.5">
                    {phase.modules?.length || 0} Modules • {phase.description}
                  </p>
                </div>
                {pOpen ? (
                  <ChevronDown className="w-4 h-4 text-[#8E929B] shrink-0" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-[#8E929B] shrink-0" />
                )}
              </button>

              {pOpen && (
                <div className="border-t border-[#23252A] p-4 space-y-3 bg-[#111214]">
                  {(phase.modules || []).map((mod, mIdx) => {
                    const modKey = `${pIdx}-${mIdx}`;
                    const mOpen = !!expandedModules[modKey];
                    const filteredTopics = (mod.topics || []).filter((t) => {
                      const matchesDiff =
                        difficultyFilter === "All" || t.difficulty === difficultyFilter;
                      const matchesQ =
                        !qLower ||
                        t.title.toLowerCase().includes(qLower) ||
                        (t.subtopics || []).some((s) => s.toLowerCase().includes(qLower)) ||
                        (t.problems || []).some((pr) => pr.title.toLowerCase().includes(qLower));
                      return matchesDiff && matchesQ;
                    });

                    if (filteredTopics.length === 0 && (qLower || difficultyFilter !== "All")) {
                      return null;
                    }

                    return (
                      <div key={modKey} className="rounded-xl border border-[#23252A] bg-[#17191C] overflow-hidden">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedModules((prev) => ({ ...prev, [modKey]: !prev[modKey] }))
                          }
                          className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#1E2025] cursor-pointer"
                        >
                          <div>
                            <p className="text-xs sm:text-sm font-bold text-white">{mod.title}</p>
                            <p className="text-[11px] text-[#8E929B]">
                              {filteredTopics.length} Topics • {mod.difficulty} • ~{mod.estimatedMinutes} min
                            </p>
                          </div>
                          {mOpen ? (
                            <ChevronDown className="w-4 h-4 text-[#8E929B] shrink-0" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-[#8E929B] shrink-0" />
                          )}
                        </button>

                        {mOpen && (
                          <div className="border-t border-[#23252A] overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                              <thead>
                                <tr className="border-b border-[#23252A] bg-[#141518] text-[10px] font-semibold uppercase tracking-wider text-[#8E929B]">
                                  <th className="py-2.5 px-4 w-12">Done</th>
                                  <th className="py-2.5 px-3">Topic &amp; Subtopics</th>
                                  <th className="py-2.5 px-3">Lesson / Code</th>
                                  <th className="py-2.5 px-3">Practice (LC / GFG)</th>
                                  <th className="py-2.5 px-3">Quiz</th>
                                  <th className="py-2.5 px-4 text-right">Level</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[#23252A] text-xs">
                                {filteredTopics.map((topic) => {
                                  const isDone = !!completedTopics[topic.slug];
                                  return (
                                    <tr key={topic.slug} className="hover:bg-[#1B1D21]/60">
                                      <td className="py-3 px-4">
                                        <button
                                          type="button"
                                          onClick={() => toggleTopicDone(topic.slug)}
                                          className={`w-5 h-5 rounded-md border flex items-center justify-center cursor-pointer transition ${
                                            isDone
                                              ? "border-[#22C55E] bg-[#22C55E]/20 text-[#22C55E]"
                                              : "border-[#3A3E46] bg-[#111214] text-transparent hover:border-[#8E929B]"
                                          }`}
                                        >
                                          <Check className="w-3.5 h-3.5" />
                                        </button>
                                      </td>

                                      <td className="py-3 px-3 min-w-[210px]">
                                        <p className={`font-semibold ${isDone ? "line-through text-[#8E929B]" : "text-white"}`}>
                                          {topic.title}
                                        </p>
                                        {topic.subtopics?.length > 0 && (
                                          <p className="text-[11px] text-[#8E929B] mt-0.5">
                                            {topic.subtopics.join(" • ")}
                                          </p>
                                        )}
                                      </td>

                                      <td className="py-3 px-3 whitespace-nowrap">
                                        <div className="flex items-center gap-1.5">
                                          <button
                                            type="button"
                                            onClick={() => openTopicModal(topic, "lesson")}
                                            className="inline-flex items-center gap-1 rounded-lg border border-[#2F3238] bg-[#111214] px-2.5 py-1 text-[11px] font-semibold text-[#E5E7EB] hover:border-[#D4A853] cursor-pointer"
                                          >
                                            <BookOpen className="w-3 h-3 text-[#D4A853]" /> Lesson
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => openTopicModal(topic, "code")}
                                            className="inline-flex items-center gap-1 rounded-lg border border-[#2F3238] bg-[#111214] px-2.5 py-1 text-[11px] font-semibold text-[#D1D5DB] hover:text-white cursor-pointer"
                                          >
                                            <Code2 className="w-3 h-3 text-[#8E929B]" /> Code
                                          </button>
                                        </div>
                                      </td>

                                      <td className="py-3 px-3">
                                        <div className="flex flex-wrap gap-1.5">
                                          {(topic.problems || []).map((prob, idx) => (
                                            <a
                                              key={idx}
                                              href={prob.url}
                                              target="_blank"
                                              rel="noreferrer"
                                              className="inline-flex items-center gap-1 rounded-lg border border-[#2F3238] bg-[#111214] px-2.5 py-1 text-[11px] font-medium text-[#D1D5DB] hover:border-[#D4A853] hover:text-white"
                                            >
                                              <span className="text-[#D4A853] font-bold">
                                                {prob.platform === "LeetCode" ? "LC" : "GFG"}
                                              </span>
                                              <span>{prob.title}</span>
                                              <ExternalLink className="w-2.5 h-2.5 text-[#8E929B]" />
                                            </a>
                                          ))}
                                        </div>
                                      </td>

                                      <td className="py-3 px-3 whitespace-nowrap">
                                        <button
                                          type="button"
                                          onClick={() => openTopicModal(topic, "quiz")}
                                          className="inline-flex items-center gap-1 rounded-lg border border-[#2F3238] bg-[#111214] px-2.5 py-1 text-[11px] font-semibold text-[#D1D5DB] hover:text-white cursor-pointer"
                                        >
                                          <ClipboardCheck className="w-3 h-3 text-[#8E929B]" /> Quiz ({topic.quizCount ?? topic.quiz?.length ?? 0})
                                        </button>
                                      </td>

                                      <td className="py-3 px-4 text-right whitespace-nowrap">
                                        <span className="rounded-md border border-[#2F3238] bg-[#111214] px-2 py-0.5 text-[10px] font-semibold text-[#9CA3AF]">
                                          {topic.difficulty}
                                        </span>
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Inline Lesson / Code / Quiz Modal */}
      {modalTopic && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl border border-[#2F3238] bg-[#17191C] p-6 space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-[#23252A] pb-3">
              <div>
                <p className="text-[11px] text-[#D4A853] font-semibold uppercase">
                  {language.name} • {modalTopic.difficulty}
                </p>
                <h3 className="text-lg font-bold text-white">{modalTopic.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setModalTopic(null)}
                className="p-1.5 rounded-lg border border-[#26282C] bg-[#111214] text-[#9CA3AF] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex gap-2">
              {[
                { id: "lesson", label: "Lesson & Dry Run" },
                { id: "code", label: "Code Example" },
                { id: "quiz", label: "Quick Quiz" },
              ].map((tabItem) => (
                <button
                  key={tabItem.id}
                  type="button"
                  onClick={() => setModalMode(tabItem.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    modalMode === tabItem.id
                      ? "bg-[#26282C] text-white border border-[#3F4451]"
                      : "border border-[#23252A] bg-[#111214] text-[#9CA3AF]"
                  }`}
                >
                  {tabItem.label}
                </button>
              ))}
            </div>

            {modalLoading ? (
              <div className="h-40 rounded-xl border border-[#26282C] bg-[#111214] animate-pulse" />
            ) : (
              <>
                {modalMode === "lesson" && (
                  <div className="space-y-3 text-xs">
                    {(() => {
                      const normLesson = modalDetail?.lessons?.[0];
                      return (
                        <>
                          <div className="rounded-xl border border-[#26282C] bg-[#111214] p-4 space-y-1.5">
                            <p className="font-bold text-white">
                              {normLesson?.title || modalTopic.title}
                            </p>
                            <p className="text-[#D1D5DB] leading-relaxed whitespace-pre-line">
                              {normLesson?.detailedTheory || normLesson?.conceptExplanation || "No theory added yet."}
                            </p>
                          </div>
                          {normLesson?.dryRun && (
                            <div className="rounded-xl border border-[#26282C] bg-[#111214] p-4 space-y-1">
                              <p className="font-semibold text-[#D4A853]">Step-by-Step Dry Run</p>
                              <p className="text-[#D1D5DB] leading-relaxed whitespace-pre-line">{normLesson.dryRun}</p>
                            </div>
                          )}
                          {normLesson?.commonMistakes?.length > 0 && (
                            <div className="rounded-xl border border-[#26282C] bg-[#111214] p-4 space-y-1.5">
                              <p className="font-semibold text-[#9CA3AF]">Common Mistakes</p>
                              <ul className="list-disc pl-4 space-y-1 text-[#9CA3AF]">
                                {normLesson.commonMistakes.map((cm, idx) => (
                                  <li key={idx}>{cm}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </div>
                )}

                {modalMode === "code" && (
                  <div className="space-y-3">
                    {(() => {
                      const codeEx = modalDetail?.lessons?.[0]?.codeExamples?.[0];
                      return (
                        <>
                          <pre className="rounded-xl border border-[#26282C] bg-[#111214] p-4 text-xs font-mono text-[#E5E7EB] overflow-x-auto whitespace-pre-wrap">
                            {codeEx?.code || "// Code example coming soon"}
                          </pre>
                          {codeEx?.explanation && (
                            <div className="rounded-xl border border-[#26282C] bg-[#111214] p-3.5 text-xs">
                              <p className="text-[#D4A853] font-semibold mb-1">Output / Notes</p>
                              <pre className="font-mono text-[#D1D5DB] whitespace-pre-wrap">{codeEx.explanation}</pre>
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </div>
                )}

                {modalMode === "quiz" && (
                  <div className="space-y-4">
                    {(modalDetail?.mcqs || []).length === 0 ? (
                      <p className="text-xs text-[#8E929B]">No quiz questions for this topic yet.</p>
                    ) : (
                      <>
                        {(modalDetail?.mcqs || []).map((q, qIdx) => (
                          <div key={q._id || qIdx} className="rounded-xl border border-[#26282C] bg-[#111214] p-4 space-y-2">
                            <p className="text-xs font-semibold text-white">
                              Q{qIdx + 1}. {q.problemStatement}
                            </p>
                            <div className="space-y-1.5">
                              {(q.mcqOptions || []).map((opt, oIdx) => {
                                const picked = quizAnswers[qIdx] === oIdx;
                                const isCorrect = q.correctOptionIndex === oIdx;
                                return (
                                  <button
                                    key={oIdx}
                                    type="button"
                                    onClick={() => setQuizAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                                    className={`w-full text-left rounded-lg border px-3 py-2 text-xs cursor-pointer ${
                                      picked
                                        ? "border-[#D4A853] bg-[#1E2025] text-white"
                                        : "border-[#23252A] bg-[#17191C] text-[#D1D5DB]"
                                    }`}
                                  >
                                    {opt}
                                    {quizSubmitted && isCorrect && (
                                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 inline ml-2" />
                                    )}
                                    {quizSubmitted && picked && !isCorrect && (
                                      <XCircle className="w-3.5 h-3.5 text-rose-400 inline ml-2" />
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                            {quizSubmitted && q.solutionExplanation && (
                              <p className="text-[11px] text-[#9CA3AF]">{q.solutionExplanation}</p>
                            )}
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => setQuizSubmitted(true)}
                          className="rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                        >
                          Check Answers
                        </button>
                      </>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
}
