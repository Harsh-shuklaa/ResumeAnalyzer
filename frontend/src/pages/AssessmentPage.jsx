import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ClipboardCheck,
  Play,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  HelpCircle,
  RefreshCw,
} from "lucide-react";
import {
  fetchAssessmentResults,
  fetchCareerProfile,
  generateCareerRoadmap,
  startAssessment,
  submitAssessment,
} from "../services/api";

const DIFF_BADGE = {
  easy: "bg-emerald-50 text-emerald-700 border-emerald-200",
  medium: "bg-amber-50 text-amber-700 border-amber-200",
  hard: "bg-rose-50 text-rose-700 border-rose-200",
};

export default function AssessmentPage() {
  const navigate = useNavigate();
  const [roles, setRoles] = useState([
    "MERN Stack Developer",
    "Frontend Developer",
    "Backend Developer",
    "Full Stack Developer",
    "Java Developer",
    "Software Engineer",
    "Data Analyst",
    "Python Developer",
    "AI/ML Engineer",
    "DevOps Engineer",
  ]);
  const [targetRole, setTargetRole] = useState("MERN Stack Developer");
  const [history, setHistory] = useState([]);
  const [active, setActive] = useState(null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      const [assessData, profileData] = await Promise.all([
        fetchAssessmentResults(),
        fetchCareerProfile().catch(() => null),
      ]);
      if (assessData.roles?.length) setRoles(assessData.roles);
      setHistory(assessData.results || []);
      const pRole = profileData?.profile?.customTargetRole || profileData?.profile?.targetRole;
      if (pRole && assessData.roles?.includes(pRole)) {
        setTargetRole(pRole);
      }
    } catch {
      // ignore offline
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStart = async () => {
    setLoading(true);
    setError("");
    setResult(null);
    setAnswers({});
    try {
      const data = await startAssessment(targetRole);
      setActive(data);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Could not start assessment.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!active) return;
    setLoading(true);
    setError("");
    try {
      const res = await submitAssessment(active.assessmentId, answers);
      setResult(res);
      setActive(null);
      await loadData();
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Submission failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateRoadmap = async () => {
    setGenerating(true);
    setError("");
    try {
      await generateCareerRoadmap(result?.targetRole || targetRole);
      navigate("/roadmap");
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Failed to generate roadmap.");
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#15162B]">Career Readiness Assessment</h1>
          <p className="text-xs sm:text-sm text-[#85869B] mt-0.5">
            Verify your actual knowledge across fundamentals, DSA, Core CS, and role-specific topics.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {error}
        </div>
      )}

      {/* Role Picker & Start */}
      <div className="rounded-2xl border border-[#E7E7F5] bg-white p-6 shadow-[0_4px_20px_rgba(17,21,47,0.03)] flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold text-[#15162B]">Target Role Assessment:</span>
          <select
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            className="rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] px-3.5 py-2 text-xs font-semibold text-[#15162B] focus:outline-none focus:border-[#5525E8]"
          >
            {roles.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={handleStart}
          className="inline-flex items-center gap-2 rounded-xl bg-[#5525E8] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#461bc9] cursor-pointer disabled:opacity-60"
        >
          <Play className="w-3.5 h-3.5" />
          {loading ? "Preparing..." : "Start Readiness Test"}
        </button>
      </div>

      {/* Active Quiz */}
      {active && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#E7E7F5] bg-white p-6 space-y-6 shadow-[0_4px_20px_rgba(17,21,47,0.03)]"
        >
          <div className="flex items-center justify-between border-b border-[#F1F1FA] pb-3">
            <h2 className="text-base font-bold text-[#15162B]">{active.targetRole} Assessment</h2>
            <span className="text-xs font-semibold text-[#5525E8]">
              {Object.keys(answers).length} / {active.questions.length} Answered
            </span>
          </div>

          <div className="space-y-5">
            {active.questions.map((q, idx) => (
              <div key={q.questionId} className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs sm:text-sm font-bold text-[#15162B]">
                    {idx + 1}. [{q.topic}]
                  </span>
                  {q.difficulty && (
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                        DIFF_BADGE[q.difficulty] || DIFF_BADGE.medium
                      }`}
                    >
                      {q.difficulty}
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-[#15162B]">{q.prompt}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, optIdx) => {
                    const selected = answers[q.questionId] === optIdx;
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [q.questionId]: optIdx }))
                        }
                        className={`text-left rounded-xl border px-3.5 py-2.5 text-xs transition cursor-pointer ${
                          selected
                            ? "border-[#5525E8] bg-[#EFEFFF] text-[#5525E8] font-semibold"
                            : "border-[#E7E7F5] bg-[#F7F7FF] text-[#475569] hover:border-[#7562F5]"
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-[#5525E8] px-6 py-3 text-xs font-semibold text-white hover:bg-[#461bc9] cursor-pointer disabled:opacity-60"
          >
            <ClipboardCheck className="w-4 h-4" />
            {loading ? "Evaluating..." : "Submit Assessment"}
          </button>
        </form>
      )}

      {/* Knowledge Profile Result */}
      {result && (
        <div className="rounded-2xl border border-[#E7E7F5] bg-white p-6 space-y-6 shadow-[0_4px_20px_rgba(17,21,47,0.03)]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F1F1FA] pb-4">
            <div>
              <p className="text-xs text-[#85869B]">Knowledge Profile ({result.targetRole})</p>
              <div className="flex items-baseline gap-3 mt-1">
                <p className="font-mono-num text-3xl font-extrabold text-[#5525E8]">
                  {result.scorePct}%
                </p>
                <span className="text-xs text-[#85869B]">
                  {result.correctCount} / {result.totalQuestions} correct • Skill Confidence:{" "}
                  <strong className="text-[#15162B]">{result.skillConfidence ?? result.scorePct}%</strong>
                </span>
              </div>
            </div>
            <button
              type="button"
              disabled={generating}
              onClick={handleGenerateRoadmap}
              className="inline-flex items-center gap-2 rounded-xl bg-[#5525E8] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#461BC9] transition cursor-pointer disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4" />
              {generating ? "Generating Roadmap..." : "Generate Personalized Roadmap"}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Strong / Revision / Weak / Unknown Topics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 mb-2">
                <CheckCircle2 className="w-3.5 h-3.5" /> Strong Topics
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(result.strongTopics?.length ? result.strongTopics : ["None yet"]).map((t) => (
                  <span key={t} className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-emerald-800 border border-emerald-200">
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 mb-2">
                <RefreshCw className="w-3.5 h-3.5" /> Needs Revision
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(result.revisionTopics?.length ? result.revisionTopics : ["None"]).map((t) => (
                  <span key={t} className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-amber-800 border border-amber-200">
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-rose-800 mb-2">
                <AlertTriangle className="w-3.5 h-3.5" /> Weak Topics
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(result.weakTopics?.length ? result.weakTopics : ["None"]).map((t) => (
                  <span key={t} className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-rose-800 border border-rose-200">
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#15162B] mb-2">
                <HelpCircle className="w-3.5 h-3.5 text-[#5525E8]" /> Unassessed / Unknown
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(result.unknownTopics?.length ? result.unknownTopics : ["All covered"]).map((t) => (
                  <span key={t} className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#85869B] border border-[#E7E7F5]">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Self-Assessed vs Verified */}
          {result.selfVsVerified?.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#85869B] mb-2.5">
                Self-Assessed vs Assessment-Verified Skills
              </h3>
              <div className="overflow-x-auto rounded-xl border border-[#E7E7F5]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F7F7FF] text-[#85869B]">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold">Skill</th>
                      <th className="px-4 py-2.5 font-semibold">Self-Assessed</th>
                      <th className="px-4 py-2.5 font-semibold">Assessment-Verified</th>
                      <th className="px-4 py-2.5 font-semibold">Score</th>
                      <th className="px-4 py-2.5 font-semibold">Calibration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E7E7F5]">
                    {result.selfVsVerified.map((row) => (
                      <tr key={row.skill}>
                        <td className="px-4 py-2.5 font-semibold text-[#15162B]">{row.skill}</td>
                        <td className="px-4 py-2.5 text-[#85869B]">{row.selfLevel}</td>
                        <td className="px-4 py-2.5 font-semibold text-[#5525E8]">{row.verifiedLevel}</td>
                        <td className="px-4 py-2.5 font-mono-num">{row.scorePct}%</td>
                        <td className="px-4 py-2.5">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              row.gapStatus === "Aligned" || row.gapStatus === "Underestimated"
                                ? "bg-emerald-50 text-emerald-700"
                                : row.gapStatus === "Overestimated"
                                ? "bg-rose-50 text-rose-700"
                                : "bg-[#EFEFFF] text-[#5525E8]"
                            }`}
                          >
                            {row.gapStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Recommendations */}
          {result.recommendations?.length > 0 && (
            <div className="rounded-xl bg-[#F7F7FF] border border-[#E7E7F5] p-4 space-y-1.5">
              <div className="text-xs font-bold text-[#15162B]">Recommendations</div>
              {result.recommendations.map((rec, i) => (
                <p key={i} className="text-xs text-[#475569]">
                  • {rec}
                </p>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Past Assessments */}
      {history.length > 0 && (
        <div className="rounded-2xl border border-[#E7E7F5] bg-white p-6 shadow-[0_4px_20px_rgba(17,21,47,0.03)]">
          <h2 className="text-sm font-bold text-[#15162B] mb-3">Recent Assessments</h2>
          <div className="divide-y divide-[#F1F1FA]">
            {history.slice(0, 5).map((item) => (
              <div key={item._id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <span className="font-semibold text-[#15162B]">{item.targetRole}</span>
                  <span className="text-[#85869B] ml-2">
                    ({item.correctCount}/{item.totalQuestions} correct)
                  </span>
                </div>
                <span className="font-mono-num font-bold text-[#5525E8]">{item.scorePct}%</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
