import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { UploadCloud, CheckCircle2, AlertTriangle, ArrowRight, Sparkles } from "lucide-react";
import ResumeScanner from "../components/ResumeScanner";

const DEFAULT_JD =
  "Looking for a MERN Stack / Full Stack Developer with experience in React, Node.js, Express.js, MongoDB, REST APIs, Git, and Docker.";

export default function AnalyzePage({
  onAnalyze,
  loading,
  scanningData,
  error,
  activeReport,
  sampleData,
  onFillSample,
}) {
  const [resumeFile, setResumeFile] = useState(null);
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState(DEFAULT_JD);
  const [pdfUrl, setPdfUrl] = useState("");

  useEffect(() => {
    if (sampleData) {
      setResumeFile(null);
      setResumeText(sampleData.resumeText);
      setJobDescription(sampleData.jobDescription);
    }
  }, [sampleData]);

  useEffect(() => {
    if (!resumeFile || !resumeFile.name.toLowerCase().endsWith(".pdf")) {
      setPdfUrl("");
      return;
    }
    const url = URL.createObjectURL(resumeFile);
    setPdfUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [resumeFile]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!resumeFile && resumeText.trim().length < 30) return;
    onAnalyze({ resumeFile, resumeText, jobDescription });
  };

  if (loading) {
    return (
      <ResumeScanner
        resumeFile={scanningData?.resumeFile}
        resumeText={scanningData?.resumeText}
      />
    );
  }

  const ats = activeReport?.ats_breakdown;
  const score = ats?.final_ats_score ?? 0;
  const params = ats?.parameters || [];
  const strengths = activeReport?.insights?.strengths || [];
  const weaknesses = activeReport?.insights?.weaknesses || [];

  const radius = 50;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (score / 100) * circ;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#15162B]">Resume Analysis</h1>
          <p className="text-xs sm:text-sm text-[#85869B] mt-0.5">
            Get detailed insights about your resume and how to improve it.
          </p>
        </div>
        <button
          type="button"
          onClick={onFillSample}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E7E7F5] bg-white px-4 py-2 text-xs font-semibold text-[#15162B] hover:border-[#5525E8] transition cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#5525E8]" />
          Load Sample Resume
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm text-rose-700 font-medium">
          {error}
        </div>
      )}

      {/* Main 2-Column Layout matching Reference */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Upload + Resume Preview + Strengths/Areas */}
        <div className="lg:col-span-8 space-y-5">
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-[#E7E7F5] bg-white p-6 shadow-[0_4px_20px_rgba(17,21,47,0.03)] grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch"
          >
            {/* Upload Box */}
            <div className="md:col-span-6 flex flex-col justify-between gap-3">
              <label className="flex-1 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#D6D6EE] bg-[#F7F7FF] p-6 text-center cursor-pointer hover:border-[#5525E8] transition">
                <div className="w-11 h-11 rounded-full bg-[#EFEFFF] text-[#5525E8] flex items-center justify-center mb-3">
                  <UploadCloud className="w-5 h-5" />
                </div>
                <p className="text-xs font-bold text-[#15162B]">
                  {resumeFile ? resumeFile.name : "Drag & drop your resume here"}
                </p>
                <p className="text-[11px] text-[#85869B] mt-1 mb-3">or</p>
                <span className="inline-flex items-center rounded-lg bg-[#5525E8] px-4 py-2 text-xs font-semibold text-white">
                  Upload File
                </span>
                <p className="text-[10px] text-[#85869B] mt-2">
                  Supports PDF, DOCX (Max 5MB)
                </p>
                <input
                  type="file"
                  accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  className="hidden"
                  onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                />
              </label>

              {!resumeFile && (
                <textarea
                  rows={3}
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  placeholder="Or paste resume text here..."
                  className="w-full rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] p-2.5 text-xs text-[#15162B] focus:outline-none focus:border-[#5525E8] focus:bg-white"
                />
              )}

              <button
                type="submit"
                disabled={!resumeFile && resumeText.trim().length < 30}
                className="w-full rounded-xl bg-[#5525E8] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#461bc9] disabled:opacity-40 cursor-pointer transition"
              >
                Run ML Resume Analysis →
              </button>
            </div>

            {/* Resume Preview */}
            <div className="md:col-span-6 rounded-2xl border border-[#E7E7F5] bg-[#F7F7FF]/60 p-4 flex flex-col">
              <p className="text-xs font-bold text-[#15162B] mb-2.5">Resume Preview</p>
              {pdfUrl ? (
                <iframe
                  src={`${pdfUrl}#toolbar=0&navpanes=0&scrollbar=0`}
                  title="Resume Preview"
                  className="w-full flex-1 min-h-[220px] rounded-xl border border-[#E7E7F5] bg-white"
                />
              ) : (
                <div className="flex-1 rounded-xl border border-[#E7E7F5] bg-white p-4 space-y-3">
                  <div className="flex items-center gap-3 pb-3 border-b border-[#F1F1FA]">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#5525E8] to-[#7562F5] text-white text-xs font-bold flex items-center justify-center">
                      HS
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#15162B]">
                        {activeReport?.candidate_name || activeReport?.filename || "Resume Preview"}
                      </p>
                      <p className="text-[10px] text-[#85869B]">
                        {activeReport?.predicted_roles?.[0]?.category || "Upload PDF or DOCX"}
                      </p>
                    </div>
                  </div>
                  <p className="text-[11px] text-[#475569] leading-relaxed line-clamp-6 whitespace-pre-wrap">
                    {resumeText ||
                      activeReport?.resume_text ||
                      "Upload a PDF/DOCX or click 'Load Sample Resume' to preview and analyze your document with our custom ML pipeline."}
                  </p>
                </div>
              )}
            </div>
          </form>

          {/* Strengths & Areas to Improve */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[#E7E7F5] bg-white p-5 space-y-3">
              <h3 className="flex items-center gap-2 text-xs font-bold text-[#15162B]">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Strengths
              </h3>
              {!activeReport ? (
                <p className="text-xs text-[#85869B]">
                  Upload and analyze a resume to see real strengths.
                </p>
              ) : strengths.length > 0 ? (
                <ul className="space-y-2">
                  {strengths.slice(0, 3).map((s, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-[#475569]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[#85869B]">No strengths flagged yet.</p>
              )}
            </div>

            <div className="rounded-2xl border border-[#E7E7F5] bg-white p-5 space-y-3">
              <h3 className="flex items-center gap-2 text-xs font-bold text-[#15162B]">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                Areas to Improve
              </h3>
              {!activeReport ? (
                <p className="text-xs text-[#85869B]">
                  Upload and analyze a resume to detect areas to improve.
                </p>
              ) : weaknesses.length > 0 ? (
                <ul className="space-y-2">
                  {weaknesses.slice(0, 3).map((w, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-[#475569]">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                      <span>{w}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-emerald-700">No major weaknesses detected.</p>
              )}
            </div>
          </div>
        </div>

        {/* Right: Circular ATS Score + Sub-scores */}
        <div className="lg:col-span-4 rounded-2xl border border-[#E7E7F5] bg-white p-6 shadow-[0_4px_20px_rgba(17,21,47,0.03)] flex flex-col justify-between gap-6">
          <div className="flex flex-col items-center pt-2">
            <div className="relative w-36 h-36 flex items-center justify-center">
              <svg className="w-36 h-36 -rotate-90" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r={radius} stroke="#E7E7F5" strokeWidth="10" fill="none" />
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  stroke="#10B981"
                  strokeWidth="10"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={circ}
                  strokeDashoffset={offset}
                />
              </svg>
              <div className="absolute text-center">
                <span className="font-mono-num text-3xl font-extrabold text-[#15162B]">{score}</span>
                <span className="block text-[11px] text-[#85869B]">/100</span>
              </div>
            </div>
            <p className="text-sm font-bold text-[#15162B] mt-3">ATS Score</p>
            <span className="mt-1 inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200 px-3 py-0.5 text-[11px] font-semibold text-emerald-700">
              {!activeReport
                ? "Not Analyzed Yet"
                : score >= 75
                ? "Excellent"
                : score >= 50
                ? "Moderate"
                : "Needs Work"}
            </span>
          </div>

          <div className="space-y-3 border-t border-[#F1F1FA] pt-4">
            {params.length > 0 ? (
              params.slice(0, 4).map((p) => (
                <div key={p.name} className="flex items-center justify-between text-xs">
                  <span className="text-[#475569] font-medium">{p.name}</span>
                  <span className="font-mono-num font-bold text-[#15162B]">{p.score}%</span>
                </div>
              ))
            ) : (
              <p className="text-xs text-[#85869B] text-center">
                Run analysis to see real ATS parameter scores.
              </p>
            )}
          </div>

          <Link
            to={activeReport?.id ? `/report/${activeReport.id}` : "/resume-improvement"}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#5525E8] px-4 py-3 text-xs font-semibold text-white hover:bg-[#461bc9] transition"
          >
            Get Suggestions
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
