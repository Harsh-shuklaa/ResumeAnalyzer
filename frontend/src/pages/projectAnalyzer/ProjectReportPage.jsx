import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ExternalLink,
  RefreshCw,
  Code2,
  FileText,
  Package,
  Bug,
  LayoutGrid,
  FolderTree,
  GitBranch,
  Star,
} from "lucide-react";
import {
  analyzeGithubRepo,
  fetchProjectDetail,
  toggleProjectIssue,
} from "../../services/api";

const SEVERITY_STYLE = {
  Critical: "bg-rose-50 text-rose-700 border-rose-200",
  High: "bg-orange-50 text-orange-700 border-orange-200",
  Medium: "bg-amber-50 text-amber-700 border-amber-200",
  Low: "bg-slate-100 text-slate-700 border-slate-200",
};

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutGrid },
  { id: "quality", label: "Code Quality", icon: Code2 },
  { id: "docs", label: "Documentation", icon: FileText },
  { id: "deps", label: "Dependencies", icon: Package },
  { id: "issues", label: "Issues", icon: Bug },
];

export default function ProjectReportPage() {
  const { projectId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rerunning, setRerunning] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("overview");
  const [severityFilter, setSeverityFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const loadDetail = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetchProjectDetail(projectId);
      setData(res);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load project report.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [projectId]);

  const handleRerun = async () => {
    if (!data?.project?.repositoryUrl) return;
    setRerunning(true);
    setError("");
    try {
      await analyzeGithubRepo(data.project.repositoryUrl, data.project.branch);
      await loadDetail();
    } catch (err) {
      setError(err.response?.data?.message || "Re-run failed.");
    } finally {
      setRerunning(false);
    }
  };

  const handleToggleIssue = async (issue) => {
    const nextStatus = issue.status === "open" ? "resolved" : "open";
    try {
      const res = await toggleProjectIssue(issue._id, nextStatus);
      setData((prev) => ({
        ...prev,
        issues: prev.issues.map((i) => (i._id === issue._id ? res.issue : i)),
      }));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update issue status.");
    }
  };

  const issues = data?.issues || [];
  const filteredIssues = useMemo(() => {
    return issues.filter((iss) => {
      if (severityFilter !== "All" && iss.severity !== severityFilter) return false;
      if (statusFilter === "Open" && iss.status !== "open") return false;
      if (statusFilter === "Resolved" && iss.status !== "resolved") return false;
      return true;
    });
  }, [issues, severityFilter, statusFilter]);

  if (loading) {
    return (
      <div className="rounded-2xl border border-[#E7E7F5] bg-white p-12 text-center text-xs text-[#85869B]">
        Loading project analysis report...
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="space-y-4">
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5525E8] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Project Analyzer
        </Link>
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {error}
        </div>
      </div>
    );
  }

  const project = data?.project || {};
  const analysis = data?.analysis || {};
  const structure = analysis.structure || {};
  const cq = analysis.codeQualityMetrics || {};
  const readme = analysis.readmeAnalysis || {};
  const deps = analysis.dependencyAnalysis || {};
  const categories = analysis.categoryScores || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5525E8] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Project Analyzer
        </Link>

        {project.sourceType === "github" && project.repositoryUrl && (
          <button
            type="button"
            disabled={rerunning}
            onClick={handleRerun}
            className="inline-flex items-center gap-2 rounded-xl border border-[#E7E7F5] bg-white px-4 py-2 text-xs font-semibold text-[#15162B] hover:border-[#5525E8] disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#5525E8] ${rerunning ? "animate-spin" : ""}`} />
            {rerunning ? "Re-running..." : "Re-run Analysis"}
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {error}
        </div>
      )}

      {/* Header Card */}
      <div className="rounded-2xl border border-[#E7E7F5] bg-white p-6 shadow-xs flex flex-wrap items-center justify-between gap-6">
        <div className="space-y-2 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold text-[#15162B] truncate">
              {project.name}
            </h1>
            {project.repositoryUrl && (
              <a
                href={project.repositoryUrl}
                target="_blank"
                rel="noreferrer"
                className="text-[#85869B] hover:text-[#5525E8]"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
            <span className="rounded-full bg-[#EFEFFF] px-2.5 py-0.5 text-[11px] font-semibold text-[#5525E8] capitalize">
              {project.sourceType}
            </span>
            {project.branch && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F7F7FF] border border-[#E7E7F5] px-2.5 py-0.5 text-[11px] text-[#475569]">
                <GitBranch className="w-3 h-3" />
                {project.branch}
              </span>
            )}
            {project.sourceType === "github" && (
              <span className="inline-flex items-center gap-1 text-xs text-[#85869B]">
                <Star className="w-3.5 h-3.5 text-amber-400" />
                {project.stars || 0}
              </span>
            )}
          </div>

          <p className="text-xs text-[#475569] max-w-3xl">{analysis.analysisSummary}</p>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {(project.programmingLanguages || []).map((lang) => (
              <span
                key={lang}
                className="rounded-full bg-[#EFEFFF] px-2.5 py-0.5 text-[11px] font-semibold text-[#5525E8]"
              >
                {lang}
              </span>
            ))}
            {(project.technologies || []).map((tech) => (
              <span
                key={tech}
                className="rounded-full bg-[#F7F7FF] border border-[#E7E7F5] px-2.5 py-0.5 text-[11px] font-medium text-[#475569]"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className="text-right shrink-0 border-l border-[#F1F1FA] pl-6">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#85869B]">
            Overall Score
          </p>
          <p className="font-mono-num text-4xl font-extrabold text-[#5525E8] mt-1">
            {analysis.overallScore ?? 0}
            <span className="text-base font-semibold text-[#85869B]">/100</span>
          </p>
          <p className="text-xs font-semibold text-[#15162B] mt-1">{analysis.projectStatus}</p>
        </div>
      </div>

      {/* Category Scores Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3">
        {categories.map((cat) => (
          <div
            key={cat.category}
            className={`rounded-2xl border p-4 shadow-xs ${
              cat.status === "evaluated"
                ? "border-[#E7E7F5] bg-white"
                : "border-dashed border-[#E7E7F5] bg-[#F7F7FF]"
            }`}
          >
            <div className="flex items-center justify-between text-[11px] text-[#85869B]">
              <span className="font-semibold text-[#15162B] truncate">{cat.category}</span>
              <span>{cat.weight}%</span>
            </div>
            <p className="font-mono-num text-2xl font-extrabold mt-2 text-[#5525E8]">
              {cat.status === "evaluated" && cat.score !== null ? `${cat.score}` : "N/A"}
            </p>
            <p className="text-[10px] text-[#85869B] mt-1 line-clamp-2">{cat.summary}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E7E7F5] pb-2">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer ${
              activeTab === id
                ? "bg-[#5525E8] text-white shadow-xs"
                : "bg-white border border-[#E7E7F5] text-[#475569] hover:border-[#5525E8]/40"
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
            {id === "issues" && (
              <span
                className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                  activeTab === id ? "bg-white/20 text-white" : "bg-[#EFEFFF] text-[#5525E8]"
                }`}
              >
                {issues.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 space-y-5">
            <div className="rounded-2xl border border-[#E7E7F5] bg-white p-6 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-[#15162B]">Strengths &amp; Weaknesses</h3>
              <ul className="space-y-2 text-xs text-emerald-700">
                {(analysis.strengths || []).map((s, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
              <ul className="space-y-2 text-xs text-amber-800 pt-2 border-t border-[#F1F1FA]">
                {(analysis.weaknesses || []).map((w, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#DFDAFF] bg-[#F3F1FF] p-6 space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#5525E8]">
                Recommended Next Improvements
              </h3>
              <ul className="list-disc list-inside text-xs text-[#475569] space-y-1.5">
                {(analysis.recommendations || []).map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl border border-[#E7E7F5] bg-white p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-2">
                <FolderTree className="w-4 h-4 text-[#5525E8]" />
                <h3 className="text-sm font-bold text-[#15162B]">Repository Structure</h3>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-[#F7F7FF] p-3">
                  <span className="text-[#85869B]">Analyzed Files</span>
                  <p className="font-mono-num text-lg font-bold text-[#15162B]">
                    {structure.totalFiles || 0}
                  </p>
                </div>
                <div className="rounded-xl bg-[#F7F7FF] p-3">
                  <span className="text-[#85869B]">Lines of Code</span>
                  <p className="font-mono-num text-lg font-bold text-[#15162B]">
                    {(structure.totalLinesOfCode || 0).toLocaleString()}
                  </p>
                </div>
                <div className="rounded-xl bg-[#F7F7FF] p-3">
                  <span className="text-[#85869B]">Code Files</span>
                  <p className="font-mono-num text-lg font-bold text-[#15162B]">
                    {structure.codeFiles || 0}
                  </p>
                </div>
                <div className="rounded-xl bg-[#F7F7FF] p-3">
                  <span className="text-[#85869B]">Ignored (build/deps)</span>
                  <p className="font-mono-num text-lg font-bold text-[#15162B]">
                    {structure.ignoredFiles || 0}
                  </p>
                </div>
              </div>

              {(structure.topFolders || []).length > 0 && (
                <div className="space-y-1.5 pt-2">
                  <p className="text-[11px] font-semibold text-[#85869B]">Top Folders</p>
                  <div className="flex flex-wrap gap-1.5">
                    {structure.topFolders.map((f) => (
                      <span
                        key={f.name}
                        className="rounded-lg bg-[#F7F7FF] border border-[#E7E7F5] px-2.5 py-1 text-[11px] text-[#15162B]"
                      >
                        {f.name} <span className="text-[#85869B]">({f.fileCount})</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {(analysis.stages || []).length > 0 && (
              <div className="rounded-2xl border border-[#E7E7F5] bg-white p-6 shadow-xs space-y-2.5">
                <h3 className="text-sm font-bold text-[#15162B]">Pipeline Execution</h3>
                <div className="space-y-1.5">
                  {analysis.stages.map((st, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between text-xs text-[#475569]"
                    >
                      <span className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                        {st.stage}
                      </span>
                      <span className="font-mono-num text-[11px] text-[#85869B]">
                        {st.durationMs} ms
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "quality" && (
        <div className="rounded-2xl border border-[#E7E7F5] bg-white p-6 shadow-xs space-y-5">
          <h3 className="text-sm font-bold text-[#15162B]">Static Code Quality Metrics</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            {[
              { label: "Source Files Analyzed", val: cq.analyzedSourceFiles ?? 0 },
              { label: "Functions Detected", val: cq.totalFunctions ?? 0 },
              { label: "Long Functions (>60 LOC)", val: cq.longFunctions ?? 0 },
              { label: "High Complexity (>12)", val: cq.highComplexityFunctions ?? 0 },
              { label: "Oversized Files (>400 LOC)", val: cq.oversizedFiles ?? 0 },
              { label: "Duplicated Blocks", val: cq.duplicatedBlocks ?? 0 },
              { label: "Error Handling Issues", val: cq.errorHandlingIssues ?? 0 },
              { label: "Debug Prints / Logs", val: cq.debugStatements ?? 0 },
            ].map((m) => (
              <div key={m.label} className="rounded-xl bg-[#F7F7FF] border border-[#E7E7F5] p-4">
                <span className="text-[#85869B]">{m.label}</span>
                <p className="font-mono-num text-2xl font-extrabold text-[#15162B] mt-1">
                  {m.val}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "docs" && (
        <div className="rounded-2xl border border-[#E7E7F5] bg-white p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#15162B]">README &amp; Documentation Audit</h3>
              <p className="text-xs text-[#85869B]">
                {readme.hasReadme
                  ? `${readme.filePath} • ${readme.wordCount} words • ${readme.headingCount} headings`
                  : "No README file detected"}
              </p>
            </div>
            <span className="font-mono-num text-2xl font-extrabold text-[#5525E8]">
              {readme.score ?? 0}/100
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {[
              { label: "Project Overview (>= 30 words)", ok: readme.checks?.hasOverview },
              { label: "Installation / Setup Steps", ok: readme.checks?.hasInstallation },
              { label: "Usage / Run Instructions", ok: readme.checks?.hasUsage },
              { label: "Environment Variable Documentation", ok: readme.checks?.hasEnvDocs },
              { label: "API / Endpoint Documentation", ok: readme.checks?.hasApiDocs },
              { label: "Screenshots / Visual Demo", ok: readme.checks?.hasScreenshots },
              { label: "Contributing Guidelines", ok: readme.checks?.hasContributing },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between rounded-xl bg-[#F7F7FF] border border-[#E7E7F5] px-4 py-3"
              >
                <span className="text-[#15162B]">{item.label}</span>
                {item.ok ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "deps" && (
        <div className="rounded-2xl border border-[#E7E7F5] bg-white p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#15162B]">Dependency Manifest Analysis</h3>
              <p className="text-xs text-[#85869B]">
                Manifests: {(deps.manifests || []).join(", ") || "None detected"}
              </p>
            </div>
            <span className="font-mono-num text-2xl font-extrabold text-[#5525E8]">
              {deps.score ?? 0}/100
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div className="rounded-xl bg-[#F7F7FF] p-4">
              <span className="text-[#85869B]">Total Dependencies</span>
              <p className="font-mono-num text-2xl font-bold text-[#15162B] mt-1">
                {deps.totalDependencies ?? 0}
              </p>
            </div>
            <div className="rounded-xl bg-[#F7F7FF] p-4">
              <span className="text-[#85869B]">Lockfile Present</span>
              <p className="text-lg font-bold text-[#15162B] mt-1">
                {deps.hasLockfile ? "Yes" : "No"}
              </p>
            </div>
            <div className="rounded-xl bg-[#F7F7FF] p-4">
              <span className="text-[#85869B]">Unpinned Packages</span>
              <p className="font-mono-num text-2xl font-bold text-amber-600 mt-1">
                {(deps.unpinnedPackages || []).length}
              </p>
            </div>
            <div className="rounded-xl bg-[#F7F7FF] p-4">
              <span className="text-[#85869B]">Potentially Unused</span>
              <p className="font-mono-num text-2xl font-bold text-[#15162B] mt-1">
                {(deps.unusedCandidates || []).length}
              </p>
            </div>
          </div>

          {(deps.unusedCandidates || []).length > 0 && (
            <div className="rounded-xl bg-[#F7F7FF] border border-[#E7E7F5] p-4 text-xs space-y-1.5">
              <p className="font-semibold text-[#15162B]">Potentially Unused npm Packages</p>
              <p className="text-[#475569]">{deps.unusedCandidates.join(", ")}</p>
            </div>
          )}
        </div>
      )}

      {activeTab === "issues" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E7E7F5] bg-white p-4 shadow-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              {["All", "Critical", "High", "Medium", "Low"].map((sev) => (
                <button
                  key={sev}
                  type="button"
                  onClick={() => setSeverityFilter(sev)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    severityFilter === sev
                      ? "bg-[#5525E8] text-white"
                      : "bg-[#F7F7FF] text-[#475569] hover:bg-[#EFEFFF]"
                  }`}
                >
                  {sev}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              {["All", "Open", "Resolved"].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    statusFilter === st
                      ? "bg-[#15162B] text-white"
                      : "bg-[#F7F7FF] text-[#475569] hover:bg-[#EFEFFF]"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {filteredIssues.length === 0 ? (
            <div className="rounded-2xl border border-[#E7E7F5] bg-white p-10 text-center text-xs text-[#85869B]">
              No issues match the selected filters.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredIssues.map((iss) => (
                <div
                  key={iss._id}
                  className={`rounded-2xl border bg-white p-5 shadow-xs space-y-3 ${
                    iss.status === "resolved" ? "border-emerald-200 opacity-75" : "border-[#E7E7F5]"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                            SEVERITY_STYLE[iss.severity] || SEVERITY_STYLE.Medium
                          }`}
                        >
                          {iss.severity}
                        </span>
                        <span className="rounded-full bg-[#EFEFFF] px-2.5 py-0.5 text-[10px] font-semibold text-[#5525E8]">
                          {iss.category}
                        </span>
                        <span className="text-[11px] text-[#85869B]">
                          Confidence: {iss.confidence} • {iss.detectionMethod}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-[#15162B]">{iss.title}</h4>
                      {iss.filePath && (
                        <p className="font-mono text-[11px] text-[#5525E8]">
                          {iss.filePath}
                          {iss.lineNumber ? `:${iss.lineNumber}` : ""}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleIssue(iss)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        iss.status === "resolved"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-[#F7F7FF] text-[#15162B] border border-[#E7E7F5] hover:border-[#5525E8]"
                      }`}
                    >
                      {iss.status === "resolved" ? "Resolved ✓" : "Mark Resolved"}
                    </button>
                  </div>

                  <p className="text-xs text-[#475569]">{iss.description}</p>
                  {iss.whyItMatters && (
                    <p className="text-xs text-[#85869B]">
                      <span className="font-semibold text-[#15162B]">Why it matters: </span>
                      {iss.whyItMatters}
                    </p>
                  )}
                  {iss.recommendation && (
                    <div className="rounded-xl bg-[#F3F1FF] border border-[#DFDAFF] px-3.5 py-2.5 text-xs text-[#15162B]">
                      <span className="font-semibold text-[#5525E8]">Recommended Fix: </span>
                      {iss.recommendation}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
