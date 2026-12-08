import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  Plus,
  Search,
  Layers,
  FileText,
  HelpCircle,
  Link2,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Archive,
  Trash2,
  Lock,
  ArrowLeft,
  Sparkles,
} from "lucide-react";
import {
  archiveCurriculum,
  createCurriculumModule,
  createCurriculumPhase,
  createCurriculumTopic,
  createLesson,
  createQuestion,
  createResource,
  createSubject,
  deleteCurriculumTopic,
  deleteSubject,
  fetchSubjectCurriculum,
  fetchSubjectOverview,
  fetchSubjects,
  generateAdminAiLessonDraft,
  publishCurriculum,
  submitCurriculumReview,
  updateCurriculumTopic,
  updateResource,
  verifyCurriculum,
} from "../services/api";

const CATEGORIES = [
  "Core Computer Science",
  "Programming Languages",
  "Development",
  "System Design",
  "Advanced",
];

const STATUSES = ["Draft", "Under Review", "Verified", "Published", "Archived"];

const WORKSPACE_TABS = [
  { id: "hierarchy", label: "Curriculum Builder", icon: Layers },
  { id: "lessons", label: "Lesson Editor", icon: FileText },
  { id: "questions", label: "Question Bank", icon: HelpCircle },
  { id: "resources", label: "Resource Manager", icon: Link2 },
  { id: "publishing", label: "Review & Publishing", icon: ShieldCheck },
];

export default function AdminSubjectLibraryPage() {
  const [overview, setOverview] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [tree, setTree] = useState(null);
  const [activeTab, setActiveTab] = useState("hierarchy");

  const [searchQ, setSearchQ] = useState("");
  const [filterCat, setFilterCat] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  // Subject form
  const [subName, setSubName] = useState("");
  const [subCategory, setSubCategory] = useState("Core Computer Science");
  const [subLang, setSubLang] = useState("Java");
  const [subDesc, setSubDesc] = useState("");

  // Hierarchy forms
  const [phaseTitle, setPhaseTitle] = useState("");
  const [phaseDesc, setPhaseDesc] = useState("");

  const [modPhaseId, setModPhaseId] = useState("");
  const [modTitle, setModTitle] = useState("");

  const [topicPhaseId, setTopicPhaseId] = useState("");
  const [topicModuleId, setTopicModuleId] = useState("");
  const [topicTitle, setTopicTitle] = useState("");
  const [topicDifficulty, setTopicDifficulty] = useState("Intermediate");
  const [topicMinutes, setTopicMinutes] = useState(45);
  const [topicSubtopicsText, setTopicSubtopicsText] = useState("");
  const [selectedTopicId, setSelectedTopicId] = useState("");
  const [prereqTopicId, setPrereqTopicId] = useState("");

  // Lesson form
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonDesc, setLessonDesc] = useState("");
  const [lessonTheory, setLessonTheory] = useState("");
  const [lessonCodeLang, setLessonCodeLang] = useState("Java");
  const [lessonCode, setLessonCode] = useState("");
  const [lessonDryRun, setLessonDryRun] = useState("");
  const [lessonMistakes, setLessonMistakes] = useState("");

  // Question form
  const [qCategory, setQCategory] = useState("Coding");
  const [qTitle, setQTitle] = useState("");
  const [qStatement, setQStatement] = useState("");
  const [qDifficulty, setQDifficulty] = useState("Medium");
  const [qApproach, setQApproach] = useState("");
  const [qTimeComplexity, setQTimeComplexity] = useState("O(n)");
  const [qSpaceComplexity, setQSpaceComplexity] = useState("O(1)");
  const [qExtPlatform, setQExtPlatform] = useState("LeetCode");
  const [qExtUrl, setQExtUrl] = useState("");

  // Resource form
  const [resTitle, setResTitle] = useState("");
  const [resUrl, setResUrl] = useState("");
  const [resPlatform, setResPlatform] = useState("GeeksforGeeks");
  const [resType, setResType] = useState("Article");

  // Publishing notes
  const [releaseNotes, setReleaseNotes] = useState("");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4000);
  };

  const loadLibrary = async () => {
    setLoading(true);
    setError("");
    try {
      const [ov, subRes] = await Promise.all([
        fetchSubjectOverview(),
        fetchSubjects({
          q: searchQ || undefined,
          category: filterCat || undefined,
          status: filterStatus || undefined,
        }),
      ]);
      setOverview(ov);
      setSubjects(subRes.subjects || []);
      setForbidden(false);
      if (!selectedSubjectId && subRes.subjects?.length > 0) {
        setSelectedSubjectId(subRes.subjects[0]._id);
      }
    } catch (err) {
      if (err?.response?.status === 403) {
        setForbidden(true);
      } else {
        setError(err?.response?.data?.message || err.message || "Failed to load Subject Library.");
      }
    } finally {
      setLoading(false);
    }
  };

  const loadTree = async (subjectId) => {
    if (!subjectId) {
      setTree(null);
      return;
    }
    try {
      const res = await fetchSubjectCurriculum(subjectId);
      setTree(res);
      if (res.phases?.length > 0 && !modPhaseId) {
        setModPhaseId(res.phases[0]._id);
        setTopicPhaseId(res.phases[0]._id);
      }
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Failed to load subject curriculum.");
    }
  };

  useEffect(() => {
    loadLibrary();
  }, [searchQ, filterCat, filterStatus]);

  useEffect(() => {
    if (selectedSubjectId) loadTree(selectedSubjectId);
  }, [selectedSubjectId]);

  const allTopicsFlat = [];
  if (tree?.phases) {
    for (const p of tree.phases) {
      for (const m of p.modules || []) {
        for (const t of m.topics || []) {
          allTopicsFlat.push({ ...t, phaseTitle: p.title, moduleTitle: m.title });
        }
      }
    }
  }

  const activeTopic = allTopicsFlat.find((t) => t._id === selectedTopicId) || allTopicsFlat[0] || null;

  const handleCreateSubject = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await createSubject({
        name: subName,
        category: subCategory,
        primaryLanguage: subLang,
        description: subDesc,
      });
      setSubName("");
      setSubDesc("");
      showToast(`Subject "${res.subject.name}" created in Draft.`);
      setSelectedSubjectId(res.subject._id);
      await loadLibrary();
    } catch (err) {
      setError(err?.response?.data?.message || err.message);
    }
  };

  const handleArchiveSubject = async (id, name) => {
    if (!window.confirm(`Archive subject "${name}"?`)) return;
    setError("");
    try {
      await deleteSubject(id);
      showToast(`Subject "${name}" archived.`);
      if (selectedSubjectId === id) setSelectedSubjectId("");
      await loadLibrary();
    } catch (err) {
      setError(err?.response?.data?.message || err.message);
    }
  };

  const handleCreatePhase = async (e) => {
    e.preventDefault();
    if (!selectedSubjectId) return;
    setError("");
    try {
      await createCurriculumPhase({
        subjectId: selectedSubjectId,
        title: phaseTitle,
        description: phaseDesc,
      });
      setPhaseTitle("");
      setPhaseDesc("");
      showToast("Phase added.");
      await loadTree(selectedSubjectId);
    } catch (err) {
      setError(err?.response?.data?.message || err.message);
    }
  };

  const handleCreateModule = async (e) => {
    e.preventDefault();
    if (!selectedSubjectId || !modPhaseId) return;
    setError("");
    try {
      await createCurriculumModule({
        subjectId: selectedSubjectId,
        phaseId: modPhaseId,
        title: modTitle,
      });
      setModTitle("");
      showToast("Module added.");
      await loadTree(selectedSubjectId);
    } catch (err) {
      setError(err?.response?.data?.message || err.message);
    }
  };

  const handleCreateTopic = async (e) => {
    e.preventDefault();
    if (!selectedSubjectId || !topicPhaseId || !topicModuleId) return;
    setError("");
    try {
      const subtopics = topicSubtopicsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean)
        .map((title, idx) => ({ title, sequence: idx + 1 }));

      const res = await createCurriculumTopic({
        subjectId: selectedSubjectId,
        phaseId: topicPhaseId,
        moduleId: topicModuleId,
        title: topicTitle,
        difficulty: topicDifficulty,
        estimatedMinutes: Number(topicMinutes) || 45,
        subtopics,
      });
      setTopicTitle("");
      setTopicSubtopicsText("");
      setSelectedTopicId(res.topic._id);
      showToast(`Topic "${res.topic.title}" added.`);
      await Promise.all([loadTree(selectedSubjectId), loadLibrary()]);
    } catch (err) {
      setError(err?.response?.data?.message || err.message);
    }
  };

  const handleAddPrerequisite = async () => {
    if (!activeTopic || !prereqTopicId) return;
    setError("");
    try {
      const existing = (activeTopic.prerequisites || []).map((p) => ({
        topicId: p.topicId,
        type: p.type,
        minCompletionPct: p.minCompletionPct,
        minAssessmentScore: p.minAssessmentScore,
      }));
      await updateCurriculumTopic(activeTopic._id, {
        prerequisites: [...existing, { topicId: prereqTopicId, type: "required" }],
      });
      setPrereqTopicId("");
      showToast("Prerequisite validated & attached.");
      await loadTree(selectedSubjectId);
    } catch (err) {
      setError(err?.response?.data?.message || err.message);
    }
  };

  const handleDeleteTopic = async (topicId, title) => {
    if (!window.confirm(`Delete topic "${title}"?`)) return;
    setError("");
    try {
      await deleteCurriculumTopic(topicId);
      showToast(`Topic "${title}" deleted.`);
      await Promise.all([loadTree(selectedSubjectId), loadLibrary()]);
    } catch (err) {
      setError(err?.response?.data?.message || err.message);
    }
  };

  const [aiDraftLoading, setAiDraftLoading] = useState(false);

  const handleGenerateAiDraft = async () => {
    if (!activeTopic || !tree?.subject) return;
    setAiDraftLoading(true);
    setError("");
    try {
      const res = await generateAdminAiLessonDraft({
        subjectName: tree.subject.name,
        primaryLanguage: tree.subject.primaryLanguage || "Java",
        topicTitle: activeTopic.title,
        difficulty: activeTopic.difficulty || "Intermediate",
      });
      const d = res?.draft || {};
      if (d.title) setLessonTitle(d.title);
      if (d.shortDescription) setLessonDesc(d.shortDescription);
      if (d.detailedTheory) setLessonTheory(d.detailedTheory);
      if (d.dryRun) setLessonDryRun(d.dryRun);
      if (d.codeExample) setLessonCode(d.codeExample);
      if (Array.isArray(d.commonMistakes)) setLessonMistakes(d.commonMistakes.join("\n"));
      setLessonCodeLang(tree.subject.primaryLanguage || "Java");
      showToast(`AI Draft generated (${res.source}). Review & edit before saving.`);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Failed to generate AI draft.");
    } finally {
      setAiDraftLoading(false);
    }
  };

  const handleCreateLesson = async (e) => {
    e.preventDefault();
    if (!activeTopic) return;
    setError("");
    try {
      await createLesson({
        topicId: activeTopic._id,
        title: lessonTitle,
        shortDescription: lessonDesc,
        detailedTheory: lessonTheory,
        dryRun: lessonDryRun,
        commonMistakes: lessonMistakes
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        codeExamples: lessonCode
          ? [{ language: lessonCodeLang, title: `${lessonCodeLang} Example`, code: lessonCode }]
          : [],
      });
      setLessonTitle("");
      setLessonDesc("");
      setLessonTheory("");
      setLessonCode("");
      setLessonDryRun("");
      setLessonMistakes("");
      showToast("Lesson saved.");
      await Promise.all([loadTree(selectedSubjectId), loadLibrary()]);
    } catch (err) {
      setError(err?.response?.data?.message || err.message);
    }
  };

  const handleCreateQuestion = async (e) => {
    e.preventDefault();
    if (!activeTopic) return;
    setError("");
    try {
      await createQuestion({
        topicId: activeTopic._id,
        category: qCategory,
        title: qTitle,
        problemStatement: qStatement,
        difficulty: qDifficulty,
        expectedApproach: qApproach,
        complexity: { time: qTimeComplexity, space: qSpaceComplexity },
        externalLinks: qExtUrl
          ? [{ platform: qExtPlatform, url: qExtUrl, title: qTitle, verificationStatus: "Pending" }]
          : [],
      });
      setQTitle("");
      setQStatement("");
      setQApproach("");
      setQExtUrl("");
      showToast("Question added to topic bank.");
      await Promise.all([loadTree(selectedSubjectId), loadLibrary()]);
    } catch (err) {
      setError(err?.response?.data?.message || err.message);
    }
  };

  const handleCreateResource = async (e) => {
    e.preventDefault();
    if (!activeTopic) return;
    setError("");
    try {
      await createResource({
        topicId: activeTopic._id,
        title: resTitle,
        url: resUrl,
        platform: resPlatform,
        resourceType: resType,
        verificationStatus: "Pending",
      });
      setResTitle("");
      setResUrl("");
      showToast("Resource added.");
      await loadTree(selectedSubjectId);
    } catch (err) {
      setError(err?.response?.data?.message || err.message);
    }
  };

  const handleVerifyResource = async (resourceId, status) => {
    setError("");
    try {
      await updateResource(resourceId, { verificationStatus: status });
      showToast(`Resource marked as ${status}.`);
      await Promise.all([loadTree(selectedSubjectId), loadLibrary()]);
    } catch (err) {
      setError(err?.response?.data?.message || err.message);
    }
  };

  const handleWorkflowAction = async (action) => {
    if (!selectedSubjectId) return;
    setError("");
    try {
      if (action === "submit") await submitCurriculumReview(selectedSubjectId, releaseNotes);
      else if (action === "verify") await verifyCurriculum(selectedSubjectId, releaseNotes);
      else if (action === "publish") await publishCurriculum(selectedSubjectId, releaseNotes);
      else if (action === "archive") await archiveCurriculum(selectedSubjectId, releaseNotes);
      setReleaseNotes("");
      showToast(`Curriculum workflow action "${action}" completed.`);
      await Promise.all([loadTree(selectedSubjectId), loadLibrary()]);
    } catch (err) {
      setError(err?.response?.data?.message || err.message);
    }
  };

  if (forbidden) {
    return (
      <div className="rounded-2xl border border-[#23252A] bg-[#17191C] p-10 text-center space-y-3 text-[#F3F4F6]">
        <Lock className="w-10 h-10 text-[#D4A853] mx-auto" />
        <h1 className="text-xl font-bold text-white">Administrator Access Required</h1>
        <p className="text-xs text-[#9CA3AF] max-w-md mx-auto">
          Only users with the <code className="text-[#D4A853]">admin</code> role can manage the Master Subject Library.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-[#F3F4F6]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/admin/curriculum" className="inline-flex items-center gap-1 text-xs text-[#8E929B] hover:text-white">
            <ArrowLeft className="w-3.5 h-3.5" /> Legacy Role Curriculum
          </Link>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2 mt-1">
            <BookOpen className="w-6 h-6 text-[#D4A853]" /> Master Subject Library
          </h1>
          <p className="text-xs text-[#8E929B]">
            Single source of truth for Subjects, Phases, Modules, Topics, Lessons, Question Banks, and Verified Resources.
          </p>
        </div>
      </div>

      {toast && (
        <div className="rounded-xl border border-[#2F3238] bg-[#17191C] px-4 py-2.5 text-xs text-white flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#D4A853]" /> {toast}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-rose-800/60 bg-[#17191C] px-4 py-3 text-xs text-rose-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" /> {error}
        </div>
      )}

      {/* A. Subject Overview */}
      {overview && (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {[
            { label: "Total Subjects", value: overview.totalSubjects },
            { label: "Published", value: overview.publishedSubjects },
            { label: "Drafts", value: overview.draftSubjects },
            { label: "Total Topics", value: overview.totalTopics },
            { label: "Total Lessons", value: overview.totalLessons },
            { label: "Total Questions", value: overview.totalQuestions },
            { label: "Pending Verify", value: overview.pendingVerification },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl border border-[#23252A] bg-[#17191C] p-3.5">
              <p className="text-[11px] text-[#8E929B]">{stat.label}</p>
              <p className="font-mono-num text-xl font-bold text-white mt-0.5">{stat.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* B. Subject Management + Directory */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Subject List */}
        <div className="lg:col-span-5 rounded-2xl border border-[#23252A] bg-[#17191C] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">Subjects Directory</h2>
            <span className="text-[11px] text-[#8E929B]">{subjects.length} found</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div className="relative sm:col-span-1">
              <Search className="w-3.5 h-3.5 text-[#6B7280] absolute left-2.5 top-2.5" />
              <input
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="Search..."
                className="w-full rounded-lg border border-[#26282C] bg-[#111214] pl-8 pr-2.5 py-1.5 text-xs text-white"
              />
            </div>
            <select
              value={filterCat}
              onChange={(e) => setFilterCat(e.target.value)}
              className="rounded-lg border border-[#26282C] bg-[#111214] px-2.5 py-1.5 text-xs text-white"
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="rounded-lg border border-[#26282C] bg-[#111214] px-2.5 py-1.5 text-xs text-white"
            >
              <option value="">All Statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="h-32 rounded-xl bg-[#111214] animate-pulse" />
          ) : subjects.length === 0 ? (
            <div className="rounded-xl border border-[#23252A] bg-[#111214] p-6 text-center text-xs text-[#8E929B]">
              No subjects yet. Create your first subject on the right.
            </div>
          ) : (
            <div className="divide-y divide-[#23252A] max-h-72 overflow-y-auto">
              {subjects.map((s) => (
                <div
                  key={s._id}
                  onClick={() => setSelectedSubjectId(s._id)}
                  className={`py-2.5 px-2.5 rounded-lg flex items-center justify-between gap-2 cursor-pointer transition ${
                    selectedSubjectId === s._id ? "bg-[#202226]" : "hover:bg-[#111214]"
                  }`}
                >
                  <div>
                    <p className="text-xs font-semibold text-white">{s.name}</p>
                    <p className="text-[11px] text-[#8E929B]">
                      {s.category} • v{s.currentVersion || 0} • {s.status}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleArchiveSubject(s._id, s.name);
                    }}
                    className="p-1.5 rounded-lg text-[#6B7280] hover:text-rose-400 cursor-pointer"
                    title="Archive subject"
                  >
                    <Archive className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Create Subject */}
        <form onSubmit={handleCreateSubject} className="lg:col-span-7 rounded-2xl border border-[#23252A] bg-[#17191C] p-5 space-y-3">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#D4A853]" /> Create New Subject
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              required
              value={subName}
              onChange={(e) => setSubName(e.target.value)}
              placeholder="Subject Name (e.g., Data Structures & Algorithms)"
              className="sm:col-span-1 rounded-xl border border-[#26282C] bg-[#111214] px-3 py-2 text-xs text-white"
            />
            <select
              value={subCategory}
              onChange={(e) => setSubCategory(e.target.value)}
              className="rounded-xl border border-[#26282C] bg-[#111214] px-3 py-2 text-xs text-white"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input
              value={subLang}
              onChange={(e) => setSubLang(e.target.value)}
              placeholder="Primary Language (e.g., Java)"
              className="rounded-xl border border-[#26282C] bg-[#111214] px-3 py-2 text-xs text-white"
            />
          </div>
          <textarea
            rows={2}
            value={subDesc}
            onChange={(e) => setSubDesc(e.target.value)}
            placeholder="Subject scope, career relevance, and learning outcomes..."
            className="w-full rounded-xl border border-[#26282C] bg-[#111214] px-3 py-2 text-xs text-white"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
          >
            Create Subject
          </button>
        </form>
      </div>

      {/* Selected Subject Workspace */}
      {tree?.subject && (
        <div className="rounded-2xl border border-[#23252A] bg-[#17191C] p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#23252A] pb-4">
            <div>
              <h2 className="text-lg font-bold text-white">{tree.subject.name}</h2>
              <p className="text-xs text-[#8E929B]">
                Status: <span className="text-[#D4A853] font-semibold">{tree.subject.status}</span> • Version: v
                {tree.subject.currentVersion || 0} • {tree.stats.phasesCount} Phases • {tree.stats.topicsCount} Topics •{" "}
                {tree.stats.lessonsCount} Lessons • {tree.stats.questionsCount} Questions
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {WORKSPACE_TABS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    activeTab === id
                      ? "bg-[#2563EB] text-white"
                      : "border border-[#26282C] bg-[#111214] text-[#9CA3AF] hover:text-white"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" /> {label}
                </button>
              ))}
            </div>
          </div>

          {/* Topic Selector Bar for Lessons / Questions / Resources */}
          {["lessons", "questions", "resources"].includes(activeTab) && (
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#26282C] bg-[#111214] p-3">
              <span className="text-xs font-semibold text-[#9CA3AF]">Active Topic:</span>
              {allTopicsFlat.length === 0 ? (
                <span className="text-xs text-amber-300">Create a Phase, Module, and Topic in Curriculum Builder first.</span>
              ) : (
                <select
                  value={activeTopic?._id || ""}
                  onChange={(e) => setSelectedTopicId(e.target.value)}
                  className="rounded-lg border border-[#2F3238] bg-[#17191C] px-3 py-1.5 text-xs text-white"
                >
                  {allTopicsFlat.map((t) => (
                    <option key={t._id} value={t._id}>
                      {t.phaseTitle} / {t.moduleTitle} / {t.title}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          {/* TAB C: CURRICULUM BUILDER */}
          {activeTab === "hierarchy" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <form onSubmit={handleCreatePhase} className="rounded-xl border border-[#26282C] bg-[#111214] p-4 space-y-2.5">
                  <h3 className="text-xs font-bold text-white">1. Add Phase</h3>
                  <input
                    required
                    value={phaseTitle}
                    onChange={(e) => setPhaseTitle(e.target.value)}
                    placeholder="Phase Title (e.g., Phase 1: Foundations)"
                    className="w-full rounded-lg border border-[#26282C] bg-[#17191C] px-3 py-1.5 text-xs text-white"
                  />
                  <input
                    value={phaseDesc}
                    onChange={(e) => setPhaseDesc(e.target.value)}
                    placeholder="Description"
                    className="w-full rounded-lg border border-[#26282C] bg-[#17191C] px-3 py-1.5 text-xs text-white"
                  />
                  <button type="submit" className="rounded-lg bg-[#26282C] hover:bg-[#32353B] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer">
                    + Add Phase
                  </button>
                </form>

                <form onSubmit={handleCreateModule} className="rounded-xl border border-[#26282C] bg-[#111214] p-4 space-y-2.5">
                  <h3 className="text-xs font-bold text-white">2. Add Module</h3>
                  <select
                    required
                    value={modPhaseId}
                    onChange={(e) => setModPhaseId(e.target.value)}
                    className="w-full rounded-lg border border-[#26282C] bg-[#17191C] px-3 py-1.5 text-xs text-white"
                  >
                    <option value="">Select Phase</option>
                    {tree.phases.map((p) => (
                      <option key={p._id} value={p._id}>{p.title}</option>
                    ))}
                  </select>
                  <input
                    required
                    value={modTitle}
                    onChange={(e) => setModTitle(e.target.value)}
                    placeholder="Module Title (e.g., Arrays)"
                    className="w-full rounded-lg border border-[#26282C] bg-[#17191C] px-3 py-1.5 text-xs text-white"
                  />
                  <button type="submit" className="rounded-lg bg-[#26282C] hover:bg-[#32353B] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer">
                    + Add Module
                  </button>
                </form>

                <form onSubmit={handleCreateTopic} className="rounded-xl border border-[#26282C] bg-[#111214] p-4 space-y-2.5">
                  <h3 className="text-xs font-bold text-white">3. Add Topic & Subtopics</h3>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      required
                      value={topicPhaseId}
                      onChange={(e) => {
                        setTopicPhaseId(e.target.value);
                        setTopicModuleId("");
                      }}
                      className="rounded-lg border border-[#26282C] bg-[#17191C] px-2 py-1.5 text-xs text-white"
                    >
                      <option value="">Phase</option>
                      {tree.phases.map((p) => (
                        <option key={p._id} value={p._id}>{p.title}</option>
                      ))}
                    </select>
                    <select
                      required
                      value={topicModuleId}
                      onChange={(e) => setTopicModuleId(e.target.value)}
                      className="rounded-lg border border-[#26282C] bg-[#17191C] px-2 py-1.5 text-xs text-white"
                    >
                      <option value="">Module</option>
                      {(tree.phases.find((p) => p._id === topicPhaseId)?.modules || []).map((m) => (
                        <option key={m._id} value={m._id}>{m.title}</option>
                      ))}
                    </select>
                  </div>
                  <input
                    required
                    value={topicTitle}
                    onChange={(e) => setTopicTitle(e.target.value)}
                    placeholder="Topic Title (e.g., Two Pointer Technique)"
                    className="w-full rounded-lg border border-[#26282C] bg-[#17191C] px-3 py-1.5 text-xs text-white"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={topicDifficulty}
                      onChange={(e) => setTopicDifficulty(e.target.value)}
                      className="rounded-lg border border-[#26282C] bg-[#17191C] px-2 py-1.5 text-xs text-white"
                    >
                      <option>Beginner</option>
                      <option>Intermediate</option>
                      <option>Advanced</option>
                    </select>
                    <input
                      type="number"
                      min={5}
                      value={topicMinutes}
                      onChange={(e) => setTopicMinutes(e.target.value)}
                      placeholder="Minutes"
                      className="rounded-lg border border-[#26282C] bg-[#17191C] px-2 py-1.5 text-xs text-white"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={topicSubtopicsText}
                    onChange={(e) => setTopicSubtopicsText(e.target.value)}
                    placeholder="Subtopics (one per line)"
                    className="w-full rounded-lg border border-[#26282C] bg-[#17191C] px-3 py-1.5 text-xs text-white"
                  />
                  <button type="submit" className="rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer">
                    + Add Topic
                  </button>
                </form>
              </div>

              {/* Prerequisite Manager */}
              {activeTopic && allTopicsFlat.length > 1 && (
                <div className="rounded-xl border border-[#26282C] bg-[#111214] p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs">
                    <span className="font-bold text-white">Prerequisite Dependency Engine</span>
                    <span className="text-[#8E929B] ml-2">
                      Add prerequisite for <strong className="text-[#D4A853]">{activeTopic.title}</strong> (cycles blocked automatically)
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={prereqTopicId}
                      onChange={(e) => setPrereqTopicId(e.target.value)}
                      className="rounded-lg border border-[#2F3238] bg-[#17191C] px-3 py-1.5 text-xs text-white"
                    >
                      <option value="">Select Prerequisite Topic</option>
                      {allTopicsFlat
                        .filter((t) => t._id !== activeTopic._id)
                        .map((t) => (
                          <option key={t._id} value={t._id}>{t.title}</option>
                        ))}
                    </select>
                    <button
                      type="button"
                      onClick={handleAddPrerequisite}
                      className="rounded-lg bg-[#26282C] hover:bg-[#32353B] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      Attach Prerequisite
                    </button>
                  </div>
                </div>
              )}

              {/* Hierarchy Tree View */}
              <div className="space-y-3">
                {tree.phases.map((phase) => (
                  <div key={phase._id} className="rounded-xl border border-[#26282C] bg-[#111214] p-4 space-y-3">
                    <p className="text-sm font-bold text-white">{phase.title}</p>
                    {(phase.modules || []).map((mod) => (
                      <div key={mod._id} className="ml-3 border-l border-[#2F3238] pl-3 space-y-2">
                        <p className="text-xs font-semibold text-[#D4A853]">{mod.title}</p>
                        {(mod.topics || []).map((topic) => (
                          <div
                            key={topic._id}
                            onClick={() => setSelectedTopicId(topic._id)}
                            className={`rounded-lg border px-3 py-2 flex flex-wrap items-center justify-between gap-2 cursor-pointer ${
                              activeTopic?._id === topic._id
                                ? "border-[#3F4451] bg-[#1E2025]"
                                : "border-[#23252A] bg-[#17191C]"
                            }`}
                          >
                            <div>
                              <p className="text-xs font-semibold text-white">{topic.title}</p>
                              <p className="text-[11px] text-[#8E929B]">
                                {topic.difficulty} • ~{topic.estimatedMinutes}m • {topic.lessons?.length || 0} lessons •{" "}
                                {topic.questions?.length || 0} questions • {topic.prerequisites?.length || 0} prereqs
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteTopic(topic._id, topic.title);
                              }}
                              className="p-1 text-[#6B7280] hover:text-rose-400 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB D: LESSON EDITOR */}
          {activeTab === "lessons" && activeTopic && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <form onSubmit={handleCreateLesson} className="lg:col-span-7 rounded-xl border border-[#26282C] bg-[#111214] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-bold text-white">Add Lesson to {activeTopic.title}</h3>
                  <button
                    type="button"
                    disabled={aiDraftLoading}
                    onClick={handleGenerateAiDraft}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#2F3238] bg-[#17191C] px-3 py-1 text-[11px] font-semibold text-[#D4A853] hover:border-[#D4A853] cursor-pointer disabled:opacity-60"
                  >
                    <Sparkles className="w-3 h-3" />
                    {aiDraftLoading ? "Generating Draft..." : "Generate AI Draft"}
                  </button>
                </div>
                <input
                  required
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  placeholder="Lesson Title"
                  className="w-full rounded-lg border border-[#26282C] bg-[#17191C] px-3 py-2 text-xs text-white"
                />
                <input
                  value={lessonDesc}
                  onChange={(e) => setLessonDesc(e.target.value)}
                  placeholder="Short description"
                  className="w-full rounded-lg border border-[#26282C] bg-[#17191C] px-3 py-2 text-xs text-white"
                />
                <textarea
                  rows={4}
                  value={lessonTheory}
                  onChange={(e) => setLessonTheory(e.target.value)}
                  placeholder="Detailed theory & concept intuition..."
                  className="w-full rounded-lg border border-[#26282C] bg-[#17191C] px-3 py-2 text-xs text-white"
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    value={lessonCodeLang}
                    onChange={(e) => setLessonCodeLang(e.target.value)}
                    placeholder="Language (Java)"
                    className="rounded-lg border border-[#26282C] bg-[#17191C] px-3 py-1.5 text-xs text-white"
                  />
                  <input
                    value={lessonDryRun}
                    onChange={(e) => setLessonDryRun(e.target.value)}
                    placeholder="Dry run summary"
                    className="sm:col-span-2 rounded-lg border border-[#26282C] bg-[#17191C] px-3 py-1.5 text-xs text-white"
                  />
                </div>
                <textarea
                  rows={4}
                  value={lessonCode}
                  onChange={(e) => setLessonCode(e.target.value)}
                  placeholder="Code example (Java primary for DSA)..."
                  className="w-full rounded-lg border border-[#26282C] bg-[#17191C] px-3 py-2 font-mono text-xs text-white"
                />
                <textarea
                  rows={2}
                  value={lessonMistakes}
                  onChange={(e) => setLessonMistakes(e.target.value)}
                  placeholder="Common mistakes (one per line)"
                  className="w-full rounded-lg border border-[#26282C] bg-[#17191C] px-3 py-2 text-xs text-white"
                />
                <button type="submit" className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
                  Save Lesson
                </button>
              </form>

              <div className="lg:col-span-5 space-y-2.5">
                <h3 className="text-xs font-bold text-[#9CA3AF]">Existing Lessons ({activeTopic.lessons?.length || 0})</h3>
                {(activeTopic.lessons || []).map((l) => (
                  <div key={l._id} className="rounded-xl border border-[#26282C] bg-[#111214] p-3.5 space-y-1">
                    <p className="text-xs font-semibold text-white">{l.title}</p>
                    <p className="text-[11px] text-[#8E929B]">{l.shortDescription || "No summary"}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB E: QUESTION BANK */}
          {activeTab === "questions" && activeTopic && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <form onSubmit={handleCreateQuestion} className="lg:col-span-7 rounded-xl border border-[#26282C] bg-[#111214] p-4 space-y-3">
                <h3 className="text-xs font-bold text-white">Add Question to {activeTopic.title}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <select
                    value={qCategory}
                    onChange={(e) => setQCategory(e.target.value)}
                    className="rounded-lg border border-[#26282C] bg-[#17191C] px-3 py-1.5 text-xs text-white"
                  >
                    {["Conceptual", "Coding", "Interview", "MCQ", "Practical", "Advanced"].map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                  <select
                    value={qDifficulty}
                    onChange={(e) => setQDifficulty(e.target.value)}
                    className="rounded-lg border border-[#26282C] bg-[#17191C] px-3 py-1.5 text-xs text-white"
                  >
                    {["Beginner", "Easy", "Medium", "Hard", "Advanced"].map((d) => (
                      <option key={d}>{d}</option>
                    ))}
                  </select>
                  <input
                    value={qTimeComplexity}
                    onChange={(e) => setQTimeComplexity(e.target.value)}
                    placeholder="Time (e.g. O(n))"
                    className="rounded-lg border border-[#26282C] bg-[#17191C] px-3 py-1.5 text-xs text-white"
                  />
                </div>
                <input
                  required
                  value={qTitle}
                  onChange={(e) => setQTitle(e.target.value)}
                  placeholder="Question Title (e.g., Two Sum)"
                  className="w-full rounded-lg border border-[#26282C] bg-[#17191C] px-3 py-2 text-xs text-white"
                />
                <textarea
                  required
                  rows={3}
                  value={qStatement}
                  onChange={(e) => setQStatement(e.target.value)}
                  placeholder="Problem statement..."
                  className="w-full rounded-lg border border-[#26282C] bg-[#17191C] px-3 py-2 text-xs text-white"
                />
                <textarea
                  rows={2}
                  value={qApproach}
                  onChange={(e) => setQApproach(e.target.value)}
                  placeholder="Expected optimal approach..."
                  className="w-full rounded-lg border border-[#26282C] bg-[#17191C] px-3 py-2 text-xs text-white"
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <select
                    value={qExtPlatform}
                    onChange={(e) => setQExtPlatform(e.target.value)}
                    className="rounded-lg border border-[#26282C] bg-[#17191C] px-3 py-1.5 text-xs text-white"
                  >
                    {["LeetCode", "GeeksforGeeks", "HackerRank", "CodeStudio", "TUF", "Other"].map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                  <input
                    value={qExtUrl}
                    onChange={(e) => setQExtUrl(e.target.value)}
                    placeholder="Verified Problem URL (optional)"
                    className="sm:col-span-2 rounded-lg border border-[#26282C] bg-[#17191C] px-3 py-1.5 text-xs text-white"
                  />
                </div>
                <button type="submit" className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
                  Save Question
                </button>
              </form>

              <div className="lg:col-span-5 space-y-2.5">
                <h3 className="text-xs font-bold text-[#9CA3AF]">Topic Questions ({activeTopic.questions?.length || 0})</h3>
                {(activeTopic.questions || []).map((q) => (
                  <div key={q._id} className="rounded-xl border border-[#26282C] bg-[#111214] p-3.5 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-white">{q.title}</span>
                      <span className="text-[10px] text-[#D4A853]">{q.category} • {q.difficulty}</span>
                    </div>
                    <p className="text-[11px] text-[#8E929B] line-clamp-2">{q.problemStatement}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB F: RESOURCE MANAGER */}
          {activeTab === "resources" && activeTopic && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <form onSubmit={handleCreateResource} className="lg:col-span-5 rounded-xl border border-[#26282C] bg-[#111214] p-4 space-y-3">
                <h3 className="text-xs font-bold text-white">Attach Resource to {activeTopic.title}</h3>
                <input
                  required
                  value={resTitle}
                  onChange={(e) => setResTitle(e.target.value)}
                  placeholder="Resource Title"
                  className="w-full rounded-lg border border-[#26282C] bg-[#17191C] px-3 py-2 text-xs text-white"
                />
                <input
                  required
                  value={resUrl}
                  onChange={(e) => setResUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-lg border border-[#26282C] bg-[#17191C] px-3 py-2 text-xs text-white"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={resPlatform}
                    onChange={(e) => setResPlatform(e.target.value)}
                    className="rounded-lg border border-[#26282C] bg-[#17191C] px-2 py-1.5 text-xs text-white"
                  >
                    {["LeetCode", "GeeksforGeeks", "HackerRank", "CodeStudio", "TUF", "Official Docs", "YouTube", "GitHub", "Other"].map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                  <select
                    value={resType}
                    onChange={(e) => setResType(e.target.value)}
                    className="rounded-lg border border-[#26282C] bg-[#17191C] px-2 py-1.5 text-xs text-white"
                  >
                    {["Official Documentation", "Video Tutorial", "Article", "Coding Problem", "GitHub Repository", "Practice Platform", "Reference Notes"].map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <button type="submit" className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
                  Add Resource
                </button>
              </form>

              <div className="lg:col-span-7 space-y-2.5">
                <h3 className="text-xs font-bold text-[#9CA3AF]">Topic Resources ({activeTopic.resources?.length || 0})</h3>
                {(activeTopic.resources || []).map((r) => (
                  <div key={r._id} className="rounded-xl border border-[#26282C] bg-[#111214] p-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-white">{r.title}</p>
                      <p className="text-[11px] text-[#8E929B]">
                        {r.platform} • {r.resourceType} • Status:{" "}
                        <span className="text-[#D4A853]">{r.verificationStatus}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleVerifyResource(r._id, "Verified")}
                        className="rounded-lg border border-[#2F3238] bg-[#17191C] px-2.5 py-1 text-[11px] font-semibold text-emerald-300 cursor-pointer"
                      >
                        Verify
                      </button>
                      <button
                        type="button"
                        onClick={() => handleVerifyResource(r._id, "Broken")}
                        className="rounded-lg border border-[#2F3238] bg-[#17191C] px-2.5 py-1 text-[11px] font-semibold text-rose-300 cursor-pointer"
                      >
                        Mark Broken
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB G: REVIEW & PUBLISHING */}
          {activeTab === "publishing" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 rounded-xl border border-[#26282C] bg-[#111214] p-5 space-y-4">
                <h3 className="text-sm font-bold text-white">Curriculum Quality Control &amp; Versioning</h3>
                <textarea
                  rows={3}
                  value={releaseNotes}
                  onChange={(e) => setReleaseNotes(e.target.value)}
                  placeholder="Review notes or version release notes..."
                  className="w-full rounded-xl border border-[#26282C] bg-[#17191C] px-3 py-2 text-xs text-white"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleWorkflowAction("submit")}
                    className="rounded-xl border border-[#2F3238] bg-[#17191C] px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    1. Submit for Review
                  </button>
                  <button
                    type="button"
                    onClick={() => handleWorkflowAction("verify")}
                    className="rounded-xl border border-[#2F3238] bg-[#17191C] px-3.5 py-2 text-xs font-semibold text-[#D4A853] cursor-pointer"
                  >
                    2. Verify Dependencies
                  </button>
                  <button
                    type="button"
                    onClick={() => handleWorkflowAction("publish")}
                    className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    3. Publish Version
                  </button>
                  <button
                    type="button"
                    onClick={() => handleWorkflowAction("archive")}
                    className="rounded-xl border border-rose-800/50 bg-[#17191C] px-3.5 py-2 text-xs font-semibold text-rose-300 cursor-pointer"
                  >
                    Archive
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-xl border border-[#26282C] bg-[#111214] p-4 space-y-2.5">
                <h3 className="text-xs font-bold text-[#9CA3AF]">Published Versions ({tree.versions?.length || 0})</h3>
                {(tree.versions || []).length === 0 ? (
                  <p className="text-xs text-[#6B7280]">No published versions yet.</p>
                ) : (
                  tree.versions.map((v) => (
                    <div key={v._id} className="rounded-lg border border-[#23252A] bg-[#17191C] p-3 text-xs">
                      <p className="font-bold text-white">v{v.versionNumber}</p>
                      <p className="text-[11px] text-[#8E929B]">{v.releaseNotes}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
