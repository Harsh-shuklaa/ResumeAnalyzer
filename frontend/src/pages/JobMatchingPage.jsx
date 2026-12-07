import { useState } from "react";
import { CheckCircle2, XCircle, Sparkles, ArrowRight } from "lucide-react";
import { matchJobWithMongo } from "../services/api";

export default function JobMatchingPage({ activeReport, onReportCreated }) {
  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [matchResult, setMatchResult] = useState(activeReport || null);
  const [error, setError] = useState("");

  const handleMatch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await matchJobWithMongo({
        title: jobTitle || "Target Role",
        company,
        resumeFile,
        resumeText: resumeFile ? "" : activeReport?.resume_text || "",
        jobDescription,
      });
      setMatchResult(res);
      if (onReportCreated) onReportCreated(res);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to calculate match.");
    } finally {
      setLoading(false);
    }
  };

  const score = Math.round(matchResult?.overall_match_score ?? 0);
  const matched = matchResult?.matched_skills || [];
  const missing = matchResult?.missing_skills || [];
  const atsParams = matchResult?.ats_breakdown?.parameters || [];

  const radius = 48;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (score / 100) * circ;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#15162B]">Job Matching</h1>
        <p className="text-xs sm:text-sm text-[#85869B] mt-0.5">
          Check how well your resume matches with a target job description.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Job Input Form */}
        <form
          onSubmit={handleMatch}
          className="lg:col-span-5 rounded-2xl border border-[#E7E7F5] bg-white p-6 shadow-[0_4px_20px_rgba(17,21,47,0.03)] space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#15162B] mb-1">Job Title</label>
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                className="w-full rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] px-3 py-2 text-xs text-[#15162B] focus:bg-white focus:border-[#5525E8] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#15162B] mb-1">
                Company (Optional)
              </label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] px-3 py-2 text-xs text-[#15162B] focus:bg-white focus:border-[#5525E8] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#15162B] mb-1">
              Paste Job Description...
            </label>
            <textarea
              rows={6}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              className="w-full rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] p-3 text-xs text-[#15162B] leading-relaxed focus:bg-white focus:border-[#5525E8] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            <label className="text-[11px] font-semibold text-[#5525E8] cursor-pointer hover:underline">
              {resumeFile ? `Using: ${resumeFile.name}` : "Attach PDF/DOCX (optional)"}
              <input
                type="file"
                accept=".pdf,.docx"
                className="hidden"
                onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
              />
            </label>
            <button
              type="submit"
              disabled={loading || jobDescription.trim().length < 20}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#5525E8] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#461bc9] disabled:opacity-40 cursor-pointer"
            >
              {loading ? "Matching..." : "Analyze Match"}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>

        {/* Middle: Circular Match Score + Matched/Missing Skills */}
        <div className="lg:col-span-3 rounded-2xl border border-[#E7E7F5] bg-white p-6 shadow-[0_4px_20px_rgba(17,21,47,0.03)] space-y-5">
          <div className="flex flex-col items-center">
            <div className="relative w-32 h-32 flex items-center justify-center">
              <svg className="w-32 h-32 -rotate-90" viewBox="0 0 112 112">
                <circle cx="56" cy="56" r={radius} stroke="#E7E7F5" strokeWidth="9" fill="none" />
                <circle
                  cx="56"
                  cy="56"
                  r={radius}
                  stroke="#10B981"
                  strokeWidth="9"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={circ}
                  strokeDashoffset={offset}
                />
              </svg>
              <div className="absolute text-center">
                <span className="font-mono-num text-2xl font-extrabold text-[#15162B]">{score}%</span>
                <span className="block text-[10px] text-[#85869B]">Match Score</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-[#15162B]">Matched Skills</p>
            <div className="flex flex-wrap gap-1.5">
              {matched.map((s) => (
                <span
                  key={s}
                  className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700"
                >
                  <CheckCircle2 className="w-3 h-3" /> {s}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-[#15162B]">Missing Skills</p>
            <div className="flex flex-wrap gap-1.5">
              {missing.map((s) => (
                <span
                  key={s}
                  className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-[11px] font-medium text-rose-700"
                >
                  <XCircle className="w-3 h-3" /> {s}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Compatibility Breakdown + Recommendation */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-[#E7E7F5] bg-white p-6 shadow-[0_4px_20px_rgba(17,21,47,0.03)] space-y-4">
            <h2 className="text-sm font-bold text-[#15162B]">Compatibility Breakdown</h2>
            <div className="space-y-3">
              {atsParams.slice(0, 4).map((p) => (
                <div key={p.name} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#475569] font-medium">{p.name}</span>
                    <span className="font-mono-num font-bold text-[#15162B]">{p.score}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#EFEFFF] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#5525E8] to-[#7562F5]"
                      style={{ width: `${p.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#DFDAFF] bg-[#F3F1FF] p-5 space-y-1.5">
            <p className="flex items-center gap-1.5 text-xs font-bold text-[#5525E8]">
              <Sparkles className="w-3.5 h-3.5" />
              Recommendation
            </p>
            <p className="text-xs text-[#475569] leading-relaxed">
              {missing.length > 0
                ? `Adding ${missing.slice(0, 2).join(" and ")} for ${jobTitle} at ${company || "this role"} can significantly boost your shortlist probability.`
                : `Great alignment for ${jobTitle}! Highlight quantified project outcomes at the top of your resume.`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
