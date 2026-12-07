import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FolderGit2,
  Upload,
  TrendingUp,
  AlertTriangle,
  ShieldAlert,
  Layers,
  ExternalLink,
  Trash2,
  ArrowRight,
  Clock,
  Globe,
  FileArchive,
  Lock,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { deleteProjectById, fetchProjectDashboard } from "../../services/api";

const STATUS_BADGE = {
  Healthy: "bg-emerald-50 text-emerald-700 border-emerald-200",
  "Needs Improvement": "bg-amber-50 text-amber-700 border-amber-200",
  Critical: "bg-rose-50 text-rose-700 border-rose-200",
};

export default function ProjectAnalyzerDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetchProjectDashboard();
      setData(res);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load Project Analyzer dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleDelete = async (e, projectId) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await deleteProjectById(projectId);
      await loadDashboard();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete project.");
    }
  };

  const stats = data?.stats || {
    totalProjects: 0,
    averageScore: 0,
    projectsNeedingImprovement: 0,
    criticalIssuesDetected: 0,
    totalOpenIssues: 0,
  };
  const projects = data?.projects || [];
  const topWeaknesses = data?.topWeaknesses || [];
  const qualityTrend = data?.qualityTrend || [];
  const recentAnalyses = data?.recentAnalyses || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-[#15162B] tracking-tight">
              Project Analyzer
            </h1>
            <span className="rounded-full bg-[#EFEFFF] border border-[#E7E7F5] px-2.5 py-0.5 text-[11px] font-semibold text-[#5525E8]">
              Intelligence Platform
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#85869B] mt-0.5">
            Static code quality, dependency health, documentation, and structural intelligence for your repositories.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/projects/new?mode=zip"
            className="inline-flex items-center gap-2 rounded-xl border border-[#E7E7F5] bg-white px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#15162B] hover:border-[#5525E8]/40 transition"
          >
            <Upload className="w-4 h-4 text-[#5525E8]" />
            Upload Project ZIP
          </Link>
          <Link
            to="/projects/new?mode=github"
            className="inline-flex items-center gap-2 rounded-xl bg-[#5525E8] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm hover:bg-[#461bc9] transition"
          >
            <FolderGit2 className="w-4 h-4" />
            Analyze GitHub Repository
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {error}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[#E7E7F5] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs text-[#85869B]">
            <span>Total Projects Analyzed</span>
            <Layers className="w-4 h-4 text-[#5525E8]" />
          </div>
          <p className="font-mono-num text-3xl font-extrabold text-[#15162B] mt-2">
            {loading ? "—" : stats.totalProjects}
          </p>
          <p className="text-[11px] text-[#85869B] mt-1">GitHub &amp; ZIP repositories</p>
        </div>

        <div className="rounded-2xl border border-[#E7E7F5] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs text-[#85869B]">
            <span>Average Quality Score</span>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="font-mono-num text-3xl font-extrabold text-[#5525E8] mt-2">
            {loading ? "—" : `${stats.averageScore}`}
            <span className="text-sm font-semibold text-[#85869B]">/100</span>
          </p>
          <p className="text-[11px] text-[#85869B] mt-1">Weighted across evaluated categories</p>
        </div>

        <div className="rounded-2xl border border-[#E7E7F5] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs text-[#85869B]">
            <span>Needing Improvement</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <p className="font-mono-num text-3xl font-extrabold text-amber-600 mt-2">
            {loading ? "—" : stats.projectsNeedingImprovement}
          </p>
          <p className="text-[11px] text-[#85869B] mt-1">Projects below healthy threshold</p>
        </div>

        <div className="rounded-2xl border border-[#E7E7F5] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs text-[#85869B]">
            <span>Critical / High Issues</span>
            <ShieldAlert className="w-4 h-4 text-rose-500" />
          </div>
          <p className="font-mono-num text-3xl font-extrabold text-rose-600 mt-2">
            {loading ? "—" : stats.criticalIssuesDetected}
          </p>
          <p className="text-[11px] text-[#85869B] mt-1">
            {stats.totalOpenIssues} total open findings
          </p>
        </div>
      </div>

      {/* Trend Chart & Top Weaknesses */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-2xl border border-[#E7E7F5] bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-[#15162B]">Code Quality Trend</h2>
              <p className="text-xs text-[#85869B]">Score progression across recent analyses</p>
            </div>
          </div>
          {qualityTrend.length > 0 ? (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={qualityTrend}>
                  <defs>
                    <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#5525E8" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#5525E8" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFEFFF" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#85869B" }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#85869B" }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #E7E7F5",
                      fontSize: "12px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke="#5525E8"
                    strokeWidth={2.5}
                    fill="url(#scoreGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-56 flex flex-col items-center justify-center text-center text-xs text-[#85869B] border border-dashed border-[#E7E7F5] rounded-xl">
              <TrendingUp className="w-6 h-6 text-[#A3A8C3] mb-2" />
              Analyze your first project to visualize quality trends over time.
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[#E7E7F5] bg-white p-6 shadow-xs flex flex-col">
          <h2 className="text-sm font-bold text-[#15162B]">Most Frequent Weaknesses</h2>
          <p className="text-xs text-[#85869B] mb-4">Recurring patterns detected across your projects</p>

          {topWeaknesses.length > 0 ? (
            <ul className="space-y-2.5 flex-1">
              {topWeaknesses.map((w, idx) => (
                <li
                  key={idx}
                  className="flex items-start justify-between gap-3 rounded-xl bg-[#F7F7FF] border border-[#E7E7F5] px-3.5 py-2.5 text-xs"
                >
                  <span className="text-[#15162B] leading-snug">{w.label}</span>
                  <span className="font-mono-num shrink-0 rounded-full bg-[#EFEFFF] px-2 py-0.5 text-[11px] font-bold text-[#5525E8]">
                    {w.count}x
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex-1 flex items-center justify-center text-xs text-[#85869B] border border-dashed border-[#E7E7F5] rounded-xl p-6 text-center">
              No recurring weaknesses recorded yet.
            </div>
          )}
        </div>
      </div>

      {/* Project Overview Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#15162B]">Analyzed Projects</h2>
          <span className="text-xs text-[#85869B]">{projects.length} project(s)</span>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-[#E7E7F5] bg-white p-10 text-center text-xs text-[#85869B]">
            Loading projects...
          </div>
        ) : projects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#DFDAFF] bg-white p-10 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#EFEFFF] text-[#5525E8] flex items-center justify-center mx-auto">
              <FolderGit2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#15162B]">No projects analyzed yet</h3>
            <p className="text-xs text-[#85869B] max-w-md mx-auto">
              Submit a public GitHub repository URL or upload a project ZIP archive to get an evidence-based code quality, documentation, and dependency report.
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <Link
                to="/projects/new?mode=github"
                className="inline-flex items-center gap-2 rounded-xl bg-[#5525E8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#461bc9]"
              >
                <FolderGit2 className="w-4 h-4" />
                Analyze GitHub Repo
              </Link>
              <Link
                to="/projects/new?mode=zip"
                className="inline-flex items-center gap-2 rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] px-4 py-2 text-xs font-semibold text-[#15162B] hover:border-[#5525E8]"
              >
                <Upload className="w-4 h-4" />
                Upload ZIP
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {projects.map((p) => (
              <div
                key={p._id}
                onClick={() => navigate(`/projects/${p._id}`)}
                className="group rounded-2xl border border-[#E7E7F5] bg-white p-5 shadow-xs hover:border-[#5525E8] transition cursor-pointer flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-[#15162B] truncate group-hover:text-[#5525E8]">
                          {p.name}
                        </h3>
                        {p.repositoryUrl && (
                          <a
                            href={p.repositoryUrl}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="text-[#85869B] hover:text-[#5525E8]"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-[#85869B] mt-0.5">
                        <span className="inline-flex items-center gap-1 capitalize">
                          {p.visibility === "zip" ? (
                            <FileArchive className="w-3 h-3" />
                          ) : p.visibility === "private" ? (
                            <Lock className="w-3 h-3" />
                          ) : (
                            <Globe className="w-3 h-3" />
                          )}
                          {p.visibility}
                        </span>
                        <span>•</span>
                        <span>{p.primaryLanguage}</span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="font-mono-num text-xl font-extrabold text-[#5525E8]">
                        {p.latestScore}
                      </span>
                      <span className="text-[11px] text-[#85869B]">/100</span>
                    </div>
                  </div>

                  {/* Languages & Frameworks */}
                  <div className="flex flex-wrap gap-1.5">
                    {(p.programmingLanguages || []).slice(0, 3).map((lang) => (
                      <span
                        key={lang}
                        className="rounded-full bg-[#EFEFFF] px-2 py-0.5 text-[10px] font-semibold text-[#5525E8]"
                      >
                        {lang}
                      </span>
                    ))}
                    {(p.technologies || []).slice(0, 3).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full bg-[#F7F7FF] border border-[#E7E7F5] px-2 py-0.5 text-[10px] font-medium text-[#475569]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#F1F1FA]">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                      STATUS_BADGE[p.latestStatus] || STATUS_BADGE["Needs Improvement"]
                    }`}
                  >
                    {p.latestStatus}
                  </span>

                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#85869B]">
                      <Clock className="w-3 h-3" />
                      {new Date(p.lastAnalyzedAt || p.updatedAt).toLocaleDateString()}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => handleDelete(e, p._id)}
                      title="Delete project"
                      className="p-1.5 rounded-lg text-[#85869B] hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Analysis History */}
      {recentAnalyses.length > 0 && (
        <div className="rounded-2xl border border-[#E7E7F5] bg-white p-6 shadow-xs space-y-3">
          <h2 className="text-sm font-bold text-[#15162B]">Recent Analysis History</h2>
          <div className="divide-y divide-[#F1F1FA]">
            {recentAnalyses.slice(0, 6).map((a) => (
              <div
                key={a._id}
                onClick={() => a.projectId?._id && navigate(`/projects/${a.projectId._id}`)}
                className="py-2.5 flex items-center justify-between gap-4 hover:bg-[#F7F7FF] px-2 rounded-lg cursor-pointer transition"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#15162B] truncate">
                    {a.projectId?.name || "Project"}
                  </p>
                  <p className="text-[11px] text-[#85869B]">
                    {a.projectId?.sourceType === "github" ? "GitHub" : "ZIP Upload"} •{" "}
                    {new Date(a.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono-num text-xs font-bold text-[#5525E8]">
                    {a.overallScore}/100
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#85869B]" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
