import { useEffect, useState } from "react";
import {
  FolderGit2,
  Search,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ExternalLink,
} from "lucide-react";
import { analyzeGithubRepo, fetchProjectReports } from "../services/api";

export default function ProjectAnalyzerPage() {
  const [repoUrl, setRepoUrl] = useState("");
  const [report, setReport] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadHistory = async () => {
    try {
      const data = await fetchProjectReports();
      setHistory(data.items || []);
    } catch {
      // ignore offline
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!repoUrl.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await analyzeGithubRepo(repoUrl.trim());
      setReport(res);
      await loadHistory();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to analyze repository.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#15162B]">Project Quality Analyzer</h1>
        <p className="text-xs sm:text-sm text-[#85869B] mt-0.5">
          Inspect any public GitHub repository for architecture, README quality, tests, and dependencies.
        </p>
      </div>

      <form
        onSubmit={handleAnalyze}
        className="rounded-2xl border border-[#E7E7F5] bg-white p-6 shadow-xs flex flex-wrap gap-3"
      >
        <div className="relative flex-1 min-w-[240px]">
          <FolderGit2 className="w-4 h-4 text-[#85869B] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="url"
            required
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
            placeholder="https://github.com/username/repository"
            className="w-full rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] pl-10 pr-4 py-2.5 text-xs sm:text-sm text-[#15162B] focus:bg-white focus:border-[#5525E8] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl bg-[#5525E8] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#461bc9] disabled:opacity-40 cursor-pointer"
        >
          <Search className="w-4 h-4" />
          {loading ? "Analyzing Repo..." : "Analyze Repository"}
        </button>
      </form>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {error}
        </div>
      )}

      {report && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Score + Checks */}
          <div className="lg:col-span-5 rounded-2xl border border-[#E7E7F5] bg-white p-6 space-y-5 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <a
                  href={report.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-base font-bold text-[#15162B] hover:text-[#5525E8]"
                >
                  {report.owner}/{report.repoName}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <p className="text-xs text-[#85869B]">
                  Primary: {report.primaryLanguage} • ★ {report.stars}
                </p>
              </div>
              <div className="text-right">
                <span className="font-mono-num text-3xl font-extrabold text-[#5525E8]">
                  {report.qualityScore}
                </span>
                <span className="text-xs text-[#85869B]">/100</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {Object.keys(report.languages || {}).map((lang) => (
                <span
                  key={lang}
                  className="rounded-full bg-[#EFEFFF] px-2.5 py-0.5 text-[11px] font-semibold text-[#5525E8]"
                >
                  {lang}
                </span>
              ))}
            </div>

            <div className="space-y-2 border-t border-[#F1F1FA] pt-4 text-xs">
              {[
                { label: `README.md (${report.checks?.readmeLength || 0} chars)`, ok: report.checks?.hasReadme },
                { label: "Automated Tests Detected", ok: report.checks?.hasTests },
                { label: "Dependency Manifest (package.json / requirements.txt)", ok: report.checks?.hasDependencyFile },
                { label: "Modular Folder Architecture", ok: report.checks?.hasModularSrc },
                { label: ".env.example Present", ok: report.checks?.hasEnvExample },
                { label: "Error Handling / Middleware Hints", ok: report.checks?.hasErrorHandlingHints },
              ].map((chk) => (
                <div key={chk.label} className="flex items-center justify-between">
                  <span className="text-[#475569]">{chk.label}</span>
                  {chk.ok ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Right: Strengths, Weaknesses & Recommendations */}
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-2xl border border-[#E7E7F5] bg-white p-6 space-y-3 shadow-xs">
              <h3 className="text-sm font-bold text-[#15162B]">Strengths &amp; Weaknesses</h3>
              <ul className="space-y-1.5 text-xs text-emerald-700">
                {(report.strengths || []).map((s, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> {s}
                  </li>
                ))}
              </ul>
              <ul className="space-y-1.5 text-xs text-amber-800 pt-2">
                {(report.weaknesses || []).map((w, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" /> {w}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#DFDAFF] bg-[#F3F1FF] p-5 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#5525E8]">
                Recommended Improvements
              </h3>
              <ul className="list-disc list-inside text-xs text-[#475569] space-y-1">
                {(report.recommendations || []).map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
              <p className="text-[11px] text-[#85869B] pt-2">{report.disclaimer}</p>
            </div>
          </div>
        </div>
      )}

      {history.length > 0 && (
        <div className="rounded-2xl border border-[#E7E7F5] bg-white p-6 space-y-3">
          <h2 className="text-sm font-bold text-[#15162B]">Recently Analyzed Repositories</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {history.map((item) => (
              <button
                key={item._id}
                type="button"
                onClick={() => setReport(item)}
                className="text-left rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] px-4 py-3 flex items-center justify-between hover:border-[#5525E8] cursor-pointer"
              >
                <div>
                  <p className="text-xs font-bold text-[#15162B]">
                    {item.owner}/{item.repoName}
                  </p>
                  <p className="text-[11px] text-[#85869B]">{item.primaryLanguage}</p>
                </div>
                <span className="font-mono-num text-sm font-extrabold text-[#5525E8]">
                  {item.qualityScore}/100
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
