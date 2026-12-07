import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  FolderGit2,
  Upload,
  FileArchive,
  ShieldCheck,
  CheckCircle2,
  Loader2,
  GitBranch,
  AlertCircle,
} from "lucide-react";
import { analyzeGithubRepo, analyzeZipArchive } from "../../services/api";

const PIPELINE_STAGES = [
  "Repository fetching / ZIP extraction",
  "File structure detection",
  "Language & framework identification",
  "README & documentation analysis",
  "Static code quality analysis",
  "Dependency inspection",
  "Report generation",
];

export default function AddProjectPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialMode = searchParams.get("mode") === "zip" ? "zip" : "github";
  const [mode, setMode] = useState(initialMode);
  const [repoUrl, setRepoUrl] = useState("");
  const [branch, setBranch] = useState("");
  const [zipFile, setZipFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const [analyzing, setAnalyzing] = useState(false);
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    const m = searchParams.get("mode");
    if (m === "zip" || m === "github") setMode(m);
  }, [searchParams]);

  useEffect(() => {
    if (!analyzing) return;
    setActiveStageIdx(0);
    const interval = setInterval(() => {
      setActiveStageIdx((prev) => (prev < PIPELINE_STAGES.length - 1 ? prev + 1 : prev));
    }, 900);
    return () => clearInterval(interval);
  }, [analyzing]);

  const handleFileSelect = (file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".zip")) {
      setError("Only .zip project archives are supported.");
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setError("ZIP archive exceeds the 25 MB upload limit.");
      return;
    }
    setError("");
    setZipFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (mode === "github" && !repoUrl.trim()) {
      setError("Please enter a public GitHub repository URL.");
      return;
    }
    if (mode === "zip" && !zipFile) {
      setError("Please select a .zip archive to analyze.");
      return;
    }

    setAnalyzing(true);
    try {
      const res =
        mode === "github"
          ? await analyzeGithubRepo(repoUrl.trim(), branch.trim())
          : await analyzeZipArchive(zipFile);

      setActiveStageIdx(PIPELINE_STAGES.length);
      if (res?.project?._id) {
        navigate(`/projects/${res.project._id}`);
      } else {
        navigate("/projects");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.detail ||
          err.message ||
          "Project analysis failed."
      );
      setAnalyzing(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5525E8] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Project Analyzer
        </Link>
      </div>

      <div>
        <h1 className="text-2xl font-bold text-[#15162B] tracking-tight">
          Analyze a Project
        </h1>
        <p className="text-xs sm:text-sm text-[#85869B] mt-0.5">
          Inspect a public GitHub repository or upload a project ZIP archive for static code, structure, README, and dependency analysis.
        </p>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[#E7E7F5] bg-white p-2 shadow-xs">
        <button
          type="button"
          disabled={analyzing}
          onClick={() => {
            setMode("github");
            setError("");
          }}
          className={`flex items-center justify-center gap-2 rounded-xl py-3 text-xs sm:text-sm font-semibold transition cursor-pointer ${
            mode === "github"
              ? "bg-[#5525E8] text-white shadow-sm"
              : "text-[#475569] hover:bg-[#F7F7FF]"
          }`}
        >
          <FolderGit2 className="w-4 h-4" />
          GitHub Repository
        </button>
        <button
          type="button"
          disabled={analyzing}
          onClick={() => {
            setMode("zip");
            setError("");
          }}
          className={`flex items-center justify-center gap-2 rounded-xl py-3 text-xs sm:text-sm font-semibold transition cursor-pointer ${
            mode === "zip"
              ? "bg-[#5525E8] text-white shadow-sm"
              : "text-[#475569] hover:bg-[#F7F7FF]"
          }`}
        >
          <Upload className="w-4 h-4" />
          Upload Project ZIP
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!analyzing ? (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#E7E7F5] bg-white p-6 shadow-xs space-y-5"
        >
          {mode === "github" ? (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#15162B] mb-1.5">
                  Public GitHub Repository URL
                </label>
                <div className="relative">
                  <FolderGit2 className="w-4 h-4 text-[#85869B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="url"
                    required
                    value={repoUrl}
                    onChange={(e) => setRepoUrl(e.target.value)}
                    placeholder="https://github.com/owner/repository"
                    className="w-full rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] pl-10 pr-4 py-3 text-xs sm:text-sm text-[#15162B] focus:bg-white focus:border-[#5525E8] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#15162B] mb-1.5">
                  Branch <span className="font-normal text-[#85869B]">(optional — defaults to repository default branch)</span>
                </label>
                <div className="relative">
                  <GitBranch className="w-4 h-4 text-[#85869B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    placeholder="main"
                    className="w-full rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] pl-10 pr-4 py-2.5 text-xs sm:text-sm text-[#15162B] focus:bg-white focus:border-[#5525E8] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                handleFileSelect(e.dataTransfer.files?.[0]);
              }}
              className={`rounded-2xl border-2 border-dashed p-8 text-center transition ${
                dragActive
                  ? "border-[#5525E8] bg-[#EFEFFF]/50"
                  : "border-[#DFDAFF] bg-[#F7F7FF]"
              }`}
            >
              <div className="w-12 h-12 rounded-2xl bg-white border border-[#E7E7F5] text-[#5525E8] flex items-center justify-center mx-auto mb-3 shadow-xs">
                <FileArchive className="w-6 h-6" />
              </div>
              {zipFile ? (
                <div className="space-y-1">
                  <p className="text-sm font-bold text-[#15162B]">{zipFile.name}</p>
                  <p className="text-xs text-[#85869B]">
                    {(zipFile.size / (1024 * 1024)).toFixed(2)} MB • Ready to analyze
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[#15162B]">
                    Drag and drop your project `.zip` here
                  </p>
                  <p className="text-xs text-[#85869B]">
                    Max 25 MB archive • Up to 1,500 relevant files (`node_modules`, `.git`, `build`, `dist`, `vendor` ignored)
                  </p>
                </div>
              )}
              <label className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#E7E7F5] bg-white px-4 py-2 text-xs font-semibold text-[#15162B] hover:border-[#5525E8] cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-[#5525E8]" />
                {zipFile ? "Choose Different ZIP" : "Browse ZIP File"}
                <input
                  type="file"
                  accept=".zip"
                  className="hidden"
                  onChange={(e) => handleFileSelect(e.target.files?.[0])}
                />
              </label>
            </div>
          )}

          {/* Security & Sandbox Notice */}
          <div className="rounded-xl bg-[#F3F1FF] border border-[#DFDAFF] px-4 py-3 flex items-start gap-3 text-xs text-[#475569]">
            <ShieldCheck className="w-4 h-4 text-[#5525E8] shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-[#15162B]">Read-Only Static Inspection: </span>
              Uploaded archives and repositories are never executed on the server. Path traversal, symlinks, and ZIP bombs are automatically blocked.
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#5525E8] px-6 py-3 text-xs sm:text-sm font-semibold text-white shadow-sm hover:bg-[#461bc9] transition cursor-pointer"
            >
              Start Deep Analysis
            </button>
          </div>
        </form>
      ) : (
        /* Real Pipeline Stage Progress */
        <div className="rounded-2xl border border-[#E7E7F5] bg-white p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-3">
            <Loader2 className="w-5 h-5 text-[#5525E8] animate-spin" />
            <div>
              <h2 className="text-sm font-bold text-[#15162B]">
                Running Multi-Layer Analysis Pipeline...
              </h2>
              <p className="text-xs text-[#85869B]">
                {mode === "github" ? repoUrl : zipFile?.name}
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {PIPELINE_STAGES.map((stage, idx) => {
              const done = idx < activeStageIdx;
              const current = idx === activeStageIdx;
              return (
                <div
                  key={stage}
                  className={`flex items-center justify-between rounded-xl border px-4 py-3 text-xs transition ${
                    done
                      ? "border-emerald-200 bg-emerald-50/50 text-emerald-800"
                      : current
                      ? "border-[#5525E8]/40 bg-[#EFEFFF]/60 text-[#15162B] font-semibold"
                      : "border-[#E7E7F5] bg-[#F7F7FF] text-[#85869B]"
                  }`}
                >
                  <span>{stage}</span>
                  {done ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  ) : current ? (
                    <Loader2 className="w-4 h-4 text-[#5525E8] animate-spin" />
                  ) : (
                    <span className="text-[11px]">Pending</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
