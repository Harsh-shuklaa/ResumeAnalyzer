import { useEffect, useState } from "react";
import { FileUp, FileText, Sparkles, X, Loader2 } from "lucide-react";

function formatBytes(bytes) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  return kb < 1024 ? `${Math.round(kb)} KB` : `${(kb / 1024).toFixed(1)} MB`;
}

const JD_PRESETS = [
  {
    label: "+ MERN Stack JD",
    text: "Hiring a MERN Stack Developer with 2+ years experience in React, Node.js, Express.js, MongoDB, Tailwind CSS, and REST APIs. Nice to have: Docker, AWS, Git.",
  },
  {
    label: "+ Data Analyst JD",
    text: "Seeking a Data Analyst proficient in SQL, Python (Pandas, NumPy), Excel, Power BI, and Tableau. Nice to have: A/B testing and statistical modeling.",
  },
  {
    label: "+ Python ML JD",
    text: "Looking for a Python Machine Learning Engineer skilled in Python, Scikit-learn, NLP, FastAPI, SQL, and Docker. Preferred: PyTorch, AWS, Kubernetes.",
  },
];

export default function UploadForm({ onAnalyze, loading, sampleData }) {
  const [mode, setMode] = useState("pdf"); // 'pdf' | 'text'
  const [resumeFile, setResumeFile] = useState(null);
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (!sampleData) return;
    setMode("text");
    setResumeFile(null);
    setResumeText(sampleData.resumeText);
    setJobDescription(sampleData.jobDescription);
  }, [sampleData]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onAnalyze({
      resumeFile: mode === "pdf" ? resumeFile : null,
      resumeText: mode === "text" ? resumeText : "",
      jobDescription,
    });
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (
      file &&
      (file.type === "application/pdf" ||
        file.name.toLowerCase().endsWith(".pdf") ||
        file.name.toLowerCase().endsWith(".docx"))
    ) {
      setResumeFile(file);
    }
  };

  const jdLength = jobDescription.trim().length;
  const resumeTextLength = resumeText.trim().length;

  const canSubmit =
    !loading &&
    jdLength >= 20 &&
    ((mode === "pdf" && resumeFile !== null) ||
      (mode === "text" && resumeTextLength >= 30));

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-[0_10px_30px_rgba(15,23,42,0.06)] space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">1. Upload Resume &amp; Job Description</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Parsed locally with Scikit-learn TF-IDF &amp; Logistic Regression
          </p>
        </div>

        <div className="flex rounded-xl bg-slate-100 p-1 text-xs border border-slate-200">
          <button
            type="button"
            onClick={() => setMode("pdf")}
            className={`px-3.5 py-1.5 rounded-lg font-medium transition cursor-pointer ${
              mode === "pdf"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            PDF Upload
          </button>
          <button
            type="button"
            onClick={() => setMode("text")}
            className={`px-3.5 py-1.5 rounded-lg font-medium transition cursor-pointer ${
              mode === "text"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Paste Text
          </button>
        </div>
      </div>

      {mode === "pdf" ? (
        <div className="space-y-3">
          <label
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 cursor-pointer transition ${
              isDragging
                ? "border-blue-500 bg-blue-50/70"
                : "border-slate-300 bg-slate-50/70 hover:border-blue-400 hover:bg-blue-50/30"
            }`}
          >
            <div className="p-3 rounded-xl bg-blue-100 text-blue-600 mb-3">
              <FileUp className="w-6 h-6" />
            </div>
            <span className="text-sm font-semibold text-slate-800 text-center">
              Drag &amp; drop your PDF or DOCX resume here, or click to browse
            </span>
            <span className="text-xs text-slate-500 mt-1">
              PDF &amp; DOCX supported • Instant local keyword &amp; section extraction
            </span>
            <input
              type="file"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className="hidden"
              onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
            />
          </label>

          {resumeFile && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-blue-200 bg-blue-50/60 px-4 py-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="text-xs font-semibold text-slate-800 truncate">
                  {resumeFile.name}
                </span>
                <span className="font-mono-num text-[11px] text-slate-500 shrink-0">
                  • {formatBytes(resumeFile.size)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setResumeFile(null)}
                className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-white transition"
                title="Remove file"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      ) : (
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <FileText className="w-4 h-4 text-blue-600" />
              Resume Text
            </label>
            <span
              className={`font-mono-num text-[11px] ${
                resumeTextLength >= 30 ? "text-emerald-600 font-medium" : "text-slate-400"
              }`}
            >
              {resumeTextLength} chars (min 30)
            </span>
          </div>
          <textarea
            rows={6}
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="Paste your resume text here (min 30 characters)..."
            className="w-full rounded-xl border border-slate-300 bg-slate-50/60 p-3.5 text-sm leading-relaxed text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none transition"
          />
        </div>
      )}

      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Target Job Description
          </label>
          <div className="flex flex-wrap items-center gap-1.5">
            {JD_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setJobDescription(preset.text)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:border-blue-400 hover:text-blue-600 transition cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
            <span
              className={`font-mono-num text-[11px] ml-1 ${
                jdLength >= 20 ? "text-blue-600 font-medium" : "text-slate-400"
              }`}
            >
              {jdLength} chars
            </span>
          </div>
        </div>
        <textarea
          rows={6}
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          placeholder="Paste the job description (required skills, responsibilities, qualifications)..."
          className="w-full rounded-xl border border-slate-300 bg-slate-50/60 p-3.5 text-sm leading-relaxed text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none transition"
        />
      </div>

      <button
        type="submit"
        disabled={!canSubmit}
        className="w-full flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3.5 text-sm font-semibold text-white shadow-md shadow-orange-500/20 hover:bg-orange-600 disabled:opacity-40 disabled:shadow-none disabled:cursor-not-allowed transition cursor-pointer"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Analyzing with ML Engine...
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            Analyze My Resume
          </>
        )}
      </button>
    </form>
  );
}
