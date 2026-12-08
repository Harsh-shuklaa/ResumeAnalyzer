import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  Code2,
  ClipboardCheck,
  Bookmark,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Lightbulb,
  AlertTriangle,
  Save,
  Clock,
  Lock,
  Bot,
  Sparkles,
} from "lucide-react";
import {
  fetchCurriculumTopic,
  saveTopicNotes,
  submitTopicAssessment,
  askCareerMentor,
} from "../services/api";

const TABS = [
  { id: "concept", label: "Concept Explanation", icon: BookOpen },
  { id: "code", label: "Implementation (Java)", icon: Code2 },
  { id: "problems", label: "Practice Problems", icon: Lightbulb },
  { id: "assessment", label: "Topic Assessment", icon: ClipboardCheck },
  { id: "notes", label: "Notes & Revision", icon: Bookmark },
  { id: "mentor", label: "AI Mentor", icon: Bot },
];

export default function TopicLearningPage() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [tab, setTab] = useState("concept");
  const [loading, setLoading] = useState(true);
  const [lockedInfo, setLockedInfo] = useState(null);
  const [error, setError] = useState("");

  // Notes state
  const [notes, setNotes] = useState("");
  const [bookmarked, setBookmarked] = useState(false);
  const [needsRevision, setNeedsRevision] = useState(false);
  const [savingNote, setSavingNote] = useState(false);

  // AI Mentor state
  const [mentorQuestion, setMentorQuestion] = useState("");
  const [mentorMode, setMentorMode] = useState("tutor");
  const [mentorLoading, setMentorLoading] = useState(false);
  const [mentorError, setMentorError] = useState("");
  const [mentorReply, setMentorReply] = useState(null);

  async function handleAskMentor(e) {
    e.preventDefault();
    if (!mentorQuestion.trim()) return;
    setMentorLoading(true);
    setMentorError("");
    try {
      const res = await askCareerMentor({
        topicSlug: slug,
        question: mentorQuestion.trim(),
        mode: mentorMode,
      });
      setMentorReply(res);
    } catch (err) {
      setMentorError(err.message || "Failed to ask AI Mentor");
    } finally {
      setMentorLoading(false);
    }
  }
  const [noteSavedMsg, setNoteSavedMsg] = useState("");

  // Assessment state
  const [answers, setAnswers] = useState({});
  const [evalResult, setEvalResult] = useState(null);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);

  // Problem hints/editorial toggles
  const [openHints, setOpenHints] = useState({});

  useEffect(() => {
    setLoading(true);
    setError("");
    setLockedInfo(null);
    fetchCurriculumTopic(slug)
      .then((res) => {
        setData(res);
        setNotes(res.userNote?.notes || "");
        setBookmarked(Boolean(res.userNote?.bookmarked));
        setNeedsRevision(Boolean(res.userNote?.needsRevision));
      })
      .catch((err) => {
        if (err?.response?.status === 403 && err?.response?.data?.locked) {
          setLockedInfo(err.response.data);
        } else {
          setError(err?.response?.data?.message || err.message || "Failed to load topic lesson.");
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  const handleSaveNotes = async (overrides = {}) => {
    setSavingNote(true);
    setNoteSavedMsg("");
    try {
      const payload = {
        notes,
        bookmarked,
        needsRevision,
        ...overrides,
      };
      const res = await saveTopicNotes(slug, payload);
      setBookmarked(Boolean(res.userNote?.bookmarked));
      setNeedsRevision(Boolean(res.userNote?.needsRevision));
      setNoteSavedMsg("Saved to your learning workspace.");
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Could not save notes.");
    } finally {
      setSavingNote(false);
    }
  };

  const handleQuizSubmit = async (e) => {
    e.preventDefault();
    const qs = data?.topic?.assessmentQuestions || [];
    const ansArray = qs.map((_, i) => (answers[i] !== undefined ? answers[i] : -1));
    setSubmittingQuiz(true);
    try {
      const res = await submitTopicAssessment(slug, ansArray);
      setEvalResult(res);
      if (res?.needsRevision !== undefined) setNeedsRevision(res.needsRevision);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Failed to submit assessment.");
    } finally {
      setSubmittingQuiz(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-14 rounded-2xl bg-[#17191C] border border-[#23252A] animate-pulse" />
        <div className="h-80 rounded-2xl bg-[#17191C] border border-[#23252A] animate-pulse" />
      </div>
    );
  }

  if (lockedInfo) {
    return (
      <div className="rounded-2xl border border-[#23252A] bg-[#17191C] p-10 text-center space-y-4">
        <Lock className="w-10 h-10 text-[#D4A853] mx-auto" />
        <h1 className="text-xl font-bold text-white">{lockedInfo.title || "Lesson Locked"}</h1>
        <p className="text-xs sm:text-sm text-[#9CA3AF] max-w-md mx-auto">
          {lockedInfo.message || "Complete the required prerequisite to unlock this lesson."}
        </p>
        {lockedInfo.missingPrerequisites?.length > 0 && (
          <div className="flex flex-wrap justify-center gap-2">
            {lockedInfo.missingPrerequisites.map((p) => (
              <span
                key={p}
                className="rounded-full border border-amber-700/60 bg-amber-950/40 px-3 py-1 text-xs font-semibold text-amber-300"
              >
                Required: {p}
              </span>
            ))}
          </div>
        )}
        <Link
          to="/roadmap"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Roadmap
        </Link>
      </div>
    );
  }

  if (error || !data?.topic) {
    return (
      <div className="rounded-2xl border border-[#23252A] bg-[#17191C] p-8 text-center space-y-3">
        <p className="text-sm font-bold text-white">{error || "Topic lesson not found."}</p>
        <Link
          to="/roadmap"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Roadmap
        </Link>
      </div>
    );
  }

  const { topic, problems = [] } = data;
  const ce = topic.conceptExplanation || {};

  return (
    <div className="space-y-6 text-[#F3F4F6]">
      {/* Breadcrumb + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-[#8E929B]">
          <Link to="/roadmap" className="inline-flex items-center gap-1 hover:text-white">
            <ArrowLeft className="w-3.5 h-3.5" /> Career Sheet
          </Link>
          <span>/</span>
          <span>{topic.subject}</span>
          <span>/</span>
          <span className="text-white font-semibold">{topic.title}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleSaveNotes({ bookmarked: !bookmarked })}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer transition ${
              bookmarked
                ? "border-[#D4A853] bg-[#2B2313] text-[#D4A853]"
                : "border-[#26282C] bg-[#17191C] text-[#D1D5DB]"
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            {bookmarked ? "Bookmarked" : "Bookmark"}
          </button>
          <button
            type="button"
            onClick={() => handleSaveNotes({ needsRevision: !needsRevision })}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer transition ${
              needsRevision
                ? "border-amber-700/60 bg-amber-950/50 text-amber-300"
                : "border-[#26282C] bg-[#17191C] text-[#D1D5DB]"
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            {needsRevision ? "Flagged for Revision" : "Mark for Revision"}
          </button>
        </div>
      </div>

      {/* Topic Header */}
      <div className="rounded-2xl border border-[#23252A] bg-[#17191C] p-6 space-y-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-2xl font-bold text-white">{topic.title}</h1>
          <span className="rounded-md bg-[#202226] border border-[#2F3238] px-2.5 py-0.5 text-[11px] font-semibold text-[#D4A853]">
            {topic.difficulty}
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-[#8E929B]">
            <Clock className="w-3.5 h-3.5" /> ~{topic.estimatedMinutes} min
          </span>
          {data.userNote?.masteryScore !== undefined && (
            <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-700/50 bg-emerald-950/40 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
              Mastery: {data.userNote.masteryScore}% ({data.userNote.masteryLevel || "Needs Revision"})
            </span>
          )}
        </div>
        <p className="text-xs sm:text-sm text-[#9CA3AF] leading-relaxed">{ce.summary}</p>
      </div>

      {/* 5 TUF Learning Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#23252A] pb-3">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer transition ${
              tab === id
                ? "bg-[#2563EB] text-white"
                : "bg-[#17191C] border border-[#23252A] text-[#9CA3AF] hover:text-white"
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: CONCEPT EXPLANATION */}
      {tab === "concept" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 space-y-4">
            <div className="rounded-2xl border border-[#23252A] bg-[#17191C] p-5 space-y-2">
              <h2 className="text-sm font-bold text-white">Beginner-Friendly Intuition</h2>
              <p className="text-xs sm:text-sm text-[#D1D5DB] leading-relaxed">{ce.beginnerIntro}</p>
            </div>

            {ce.terminology?.length > 0 && (
              <div className="rounded-2xl border border-[#23252A] bg-[#17191C] p-5 space-y-3">
                <h2 className="text-sm font-bold text-white">Key Terminology</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {ce.terminology.map((t) => (
                    <div
                      key={t.term}
                      className="rounded-xl border border-[#26282C] bg-[#111214] p-3.5 space-y-1"
                    >
                      <p className="text-xs font-bold text-[#D4A853]">{t.term}</p>
                      <p className="text-xs text-[#9CA3AF]">{t.definition}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-4 space-y-4">
            {ce.realWorldApps?.length > 0 && (
              <div className="rounded-2xl border border-[#23252A] bg-[#17191C] p-5 space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#D4A853]">
                  Real-World Applications
                </h3>
                <ul className="space-y-1.5 text-xs text-[#D1D5DB]">
                  {ce.realWorldApps.map((app, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{app}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {ce.commonMisconceptions?.length > 0 && (
              <div className="rounded-2xl border border-rose-900/40 bg-[#17191C] p-5 space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-rose-400">
                  Common Misconceptions
                </h3>
                <ul className="space-y-1.5 text-xs text-[#D1D5DB]">
                  {ce.commonMisconceptions.map((m, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: JAVA IMPLEMENTATIONS (BRUTE -> BETTER -> OPTIMAL) */}
      {tab === "code" && (
        <div className="space-y-5">
          {(topic.implementations || []).map((impl, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-[#23252A] bg-[#17191C] p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#D4A853]">
                    {impl.language}
                  </span>
                  <h2 className="text-sm sm:text-base font-bold text-white">{impl.approachName}</h2>
                </div>
                <div className="flex gap-2 text-[11px] font-mono-num">
                  <span className="rounded-lg bg-[#111214] border border-[#26282C] px-2.5 py-1 text-emerald-400">
                    Time: {impl.timeComplexity}
                  </span>
                  <span className="rounded-lg bg-[#111214] border border-[#26282C] px-2.5 py-1 text-blue-400">
                    Space: {impl.spaceComplexity}
                  </span>
                </div>
              </div>

              <pre className="rounded-xl border border-[#26282C] bg-[#0D0E10] p-4 overflow-x-auto text-xs text-[#E5E7EB] font-mono leading-relaxed">
                <code>{impl.code}</code>
              </pre>

              <p className="text-xs text-[#D1D5DB]">{impl.explanation}</p>
              {impl.dryRun && (
                <div className="rounded-xl border border-[#26282C] bg-[#111214] p-3 text-xs text-[#9CA3AF]">
                  <strong className="text-white">Dry Run:</strong> {impl.dryRun}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: PRACTICE PROBLEMS */}
      {tab === "problems" && (
        <div className="space-y-4">
          {problems.length === 0 ? (
            <p className="text-xs text-[#8E929B]">No practice problems linked yet.</p>
          ) : (
            problems.map((p, idx) => {
              const showHint = Boolean(openHints[p.slug || idx]);
              return (
                <div
                  key={p.slug || idx}
                  className="rounded-2xl border border-[#23252A] bg-[#17191C] p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-white">{p.title}</h3>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-semibold border ${
                          p.difficulty === "Easy"
                            ? "bg-emerald-950/60 text-emerald-400 border-emerald-800/60"
                            : p.difficulty === "Hard"
                            ? "bg-rose-950/60 text-rose-400 border-rose-800/60"
                            : "bg-amber-950/60 text-amber-300 border-amber-800/60"
                        }`}
                      >
                        {p.difficulty}
                      </span>
                      {(p.companyTags || []).slice(0, 3).map((c) => (
                        <span
                          key={c}
                          className="rounded-md bg-[#202226] px-2 py-0.5 text-[10px] text-[#9CA3AF]"
                        >
                          {c}
                        </span>
                      ))}
                    </div>

                    {p.externalUrl &&
                      (p.externalUrl.startsWith("/") ? (
                        <Link
                          to={p.externalUrl}
                          className="rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          Open in {p.platform || "SmartHire AI"}
                        </Link>
                      ) : (
                        <a
                          href={p.externalUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-[#202226] border border-[#2F3238] px-3 py-1.5 text-xs font-semibold text-[#D4A853] hover:border-[#D4A853]/60"
                        >
                          Solve on {p.platform || "LeetCode"} <ExternalLink className="w-3 h-3" />
                        </a>
                      ))}
                  </div>

                  <p className="text-xs text-[#D1D5DB]">{p.statement}</p>

                  {(p.hints?.length > 0 || p.editorial) && (
                    <div>
                      <button
                        type="button"
                        onClick={() =>
                          setOpenHints((prev) => ({ ...prev, [p.slug || idx]: !showHint }))
                        }
                        className="text-xs font-semibold text-[#D4A853] hover:underline cursor-pointer"
                      >
                        {showHint ? "Hide Hints & Editorial" : "Show Hints & Editorial"}
                      </button>
                      {showHint && (
                        <div className="mt-2 rounded-xl border border-[#26282C] bg-[#111214] p-3.5 space-y-2 text-xs text-[#9CA3AF]">
                          {p.hints?.length > 0 && (
                            <p>
                              <strong className="text-white">Hint:</strong> {p.hints.join(" ")}
                            </p>
                          )}
                          {p.editorial && (
                            <p>
                              <strong className="text-white">Editorial:</strong> {p.editorial}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 4: TOPIC ASSESSMENT */}
      {tab === "assessment" && (
        <form
          onSubmit={handleQuizSubmit}
          className="rounded-2xl border border-[#23252A] bg-[#17191C] p-6 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-white">Topic Understanding Check</h2>
            {evalResult && (
              <span
                className={`font-mono-num text-sm font-bold ${
                  evalResult.scorePct >= 70 ? "text-emerald-400" : "text-amber-300"
                }`}
              >
                Score: {evalResult.scorePct}% ({evalResult.correct}/{evalResult.total})
              </span>
            )}
          </div>

          {(topic.assessmentQuestions || []).map((q, qIdx) => (
            <div key={qIdx} className="space-y-2 border-b border-[#23252A] pb-4 last:border-b-0">
              <p className="text-xs sm:text-sm font-semibold text-white">
                {qIdx + 1}. {q.question}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {q.options.map((opt, oIdx) => {
                  const selected = answers[qIdx] === oIdx;
                  const resultItem = evalResult?.breakdown?.[qIdx];
                  return (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                      className={`rounded-xl border px-3.5 py-2.5 text-left text-xs cursor-pointer transition ${
                        selected
                          ? "border-[#2563EB] bg-[#202226] text-white"
                          : "border-[#26282C] bg-[#111214] text-[#D1D5DB] hover:border-[#3A3D45]"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {evalResult?.breakdown?.[qIdx] && (
                <p
                  className={`text-xs flex items-center gap-1.5 pt-1 ${
                    evalResult.breakdown[qIdx].isCorrect ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {evalResult.breakdown[qIdx].isCorrect ? (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5 shrink-0" />
                  )}
                  {evalResult.breakdown[qIdx].explanation}
                </p>
              )}
            </div>
          ))}

          <button
            type="submit"
            disabled={submittingQuiz}
            className="rounded-xl bg-[#2563EB] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
          >
            {submittingQuiz ? "Grading..." : "Submit Topic Assessment"}
          </button>
        </form>
      )}

      {/* TAB 5: NOTES & REVISION */}
      {tab === "notes" && (
        <div className="rounded-2xl border border-[#23252A] bg-[#17191C] p-6 space-y-4">
          <h2 className="text-base font-bold text-white">Personal Notes &amp; Revision</h2>
          <textarea
            rows={7}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Write key takeaways, edge cases, complexity notes, or formulas for revision..."
            className="w-full rounded-xl border border-[#26282C] bg-[#111214] p-3.5 text-xs sm:text-sm text-white focus:outline-none focus:border-[#2563EB]"
          />
          {noteSavedMsg && <p className="text-xs text-emerald-400">{noteSavedMsg}</p>}
          <button
            type="button"
            disabled={savingNote}
            onClick={() => handleSaveNotes()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            {savingNote ? "Saving..." : "Save Notes"}
          </button>
        </div>
      )}

      {/* TAB 6: AI MENTOR */}
      {tab === "mentor" && (
        <div className="rounded-2xl border border-[#23252A] bg-[#17191C] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#D4A853]" /> Context-Aware AI Mentor
              </h2>
              <p className="text-xs text-[#9CA3AF] mt-0.5">
                Ask concept questions, request a step-by-step hint, or clarify interview edge cases for {topic.title}.
              </p>
            </div>
            <div className="inline-flex rounded-xl border border-[#26282C] bg-[#111214] p-1">
              {[
                { id: "tutor", label: "Concept Tutor" },
                { id: "hint", label: "Socratic Hint" },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMentorMode(m.id)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold cursor-pointer transition ${
                    mentorMode === m.id
                      ? "bg-[#2563EB] text-white"
                      : "text-[#9CA3AF] hover:text-white"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleAskMentor} className="space-y-3">
            <textarea
              rows={3}
              value={mentorQuestion}
              onChange={(e) => setMentorQuestion(e.target.value)}
              placeholder={`Ask about ${topic.title} (e.g., "Why does two-pointer reduce O(n^2) to O(n)?" or "Give me a hint for edge cases")...`}
              className="w-full rounded-xl border border-[#26282C] bg-[#111214] p-3.5 text-xs sm:text-sm text-white focus:outline-none focus:border-[#2563EB]"
            />
            {mentorError && <p className="text-xs text-rose-400">{mentorError}</p>}
            <button
              type="submit"
              disabled={mentorLoading || !mentorQuestion.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-50 cursor-pointer"
            >
              <Bot className="w-3.5 h-3.5" />
              {mentorLoading ? "Thinking..." : "Ask AI Mentor"}
            </button>
          </form>

          {mentorReply && (
            <div className="rounded-xl border border-[#26282C] bg-[#111214] p-5 space-y-4">
              <div className="flex items-center justify-between text-[11px] text-[#8E929B]">
                <span>Response Mode: {mentorReply.source === "gemini" ? "Gemini Mentor" : "Curriculum Mentor"}</span>
                {mentorReply.context?.masteryScore !== undefined && (
                  <span>Mastery Context: {mentorReply.context.masteryScore}%</span>
                )}
              </div>
              <div className="text-xs sm:text-sm text-[#E5E7EB] whitespace-pre-line leading-relaxed">
                {mentorReply.answer}
              </div>
              {Array.isArray(mentorReply.keyTakeaways) && mentorReply.keyTakeaways.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-[#D4A853]">Key Takeaways</p>
                  <ul className="list-disc pl-5 space-y-1 text-xs text-[#D1D5DB]">
                    {mentorReply.keyTakeaways.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
              {mentorReply.nextAction && (
                <div className="rounded-lg border border-emerald-800/40 bg-emerald-950/30 px-3.5 py-2.5 text-xs text-emerald-300">
                  <span className="font-semibold">Next Action:</span> {mentorReply.nextAction}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
