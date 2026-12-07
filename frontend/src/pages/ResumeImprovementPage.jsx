import { useState } from "react";
import { Download, Check, X, Sparkles, RefreshCw, Wand2 } from "lucide-react";
import { improveResumeAI } from "../services/api";

export default function ResumeImprovementPage({ activeReport, onReAnalyze, loading }) {
  const [resumeText, setResumeText] = useState(activeReport?.resume_text || "");
  const [decisions, setDecisions] = useState({});
  const [aiSuggestions, setAiSuggestions] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  const suggestions =
    aiSuggestions ||
    activeReport?.action_plan?.filter((s) => s.example_text) ||
    [];

  const handleGenerateAI = async () => {
    setAiLoading(true);
    try {
      const res = await improveResumeAI({
        resumeText,
        targetRole: activeReport?.predicted_roles?.[0]?.category || "Software Developer",
      });
      if (res.suggestions?.length) {
        setAiSuggestions(res.suggestions);
        setDecisions({});
      }
    } finally {
      setAiLoading(false);
    }
  };

  const acceptedCount = Object.values(decisions).filter((v) => v === "accepted").length;
  const rejectedCount = Object.values(decisions).filter((v) => v === "rejected").length;

  const handleAccept = (idx, text) => {
    if (decisions[idx] === "accepted") return;
    setDecisions((d) => ({ ...d, [idx]: "accepted" }));
    setResumeText((prev) => `${prev.trim()}\n• ${text}`);
  };

  const handleReject = (idx) => {
    setDecisions((d) => ({ ...d, [idx]: "rejected" }));
  };

  const handleDownload = () => {
    const blob = new Blob([resumeText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "SmartHire_Improved_Resume.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#15162B]">Resume Improvement</h1>
          <p className="text-xs sm:text-sm text-[#85869B] mt-0.5">
            Review AI/NLP suggestions side-by-side and accept improvements into your resume.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={aiLoading || resumeText.trim().length < 30}
            onClick={handleGenerateAI}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFDAFF] bg-[#F3F1FF] px-4 py-2.5 text-xs font-semibold text-[#5525E8] hover:bg-[#E7E2FF] disabled:opacity-50 cursor-pointer"
          >
            <Wand2 className="w-3.5 h-3.5" />
            {aiLoading ? "Generating..." : "Generate AI Suggestions"}
          </button>
          {onReAnalyze && (
            <button
              type="button"
              disabled={loading}
              onClick={() =>
                onReAnalyze({
                  resumeFile: null,
                  resumeText,
                  jobDescription:
                    activeReport?.job_description ||
                    "Hiring MERN Stack Developer with React, Node.js, MongoDB, TypeScript, and Docker.",
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E7E7F5] bg-white px-4 py-2.5 text-xs font-semibold text-[#15162B] hover:border-[#5525E8] cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              Re-Score Resume
            </button>
          )}
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#5525E8] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#461bc9] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download Improved Resume
          </button>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="flex flex-wrap gap-3 text-xs">
        <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 font-semibold text-emerald-700">
          Accepted: {acceptedCount}
        </span>
        <span className="rounded-full bg-[#EFEFFF] border border-[#DFDAFF] px-3 py-1 font-semibold text-[#5525E8]">
          Pending: {Math.max(0, suggestions.length - acceptedCount - rejectedCount)}
        </span>
        <span className="rounded-full bg-slate-100 border border-slate-200 px-3 py-1 font-semibold text-[#85869B]">
          Rejected: {rejectedCount}
        </span>
      </div>

      {/* Side-by-side Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 rounded-2xl border border-[#E7E7F5] bg-white p-6 space-y-3">
          <h2 className="text-sm font-bold text-[#15162B]">Editable Resume Content</h2>
          <textarea
            rows={14}
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            className="w-full rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] p-4 text-xs font-mono text-[#15162B] leading-relaxed focus:bg-white focus:border-[#5525E8] focus:outline-none"
          />
        </div>

        <div className="lg:col-span-6 space-y-4">
          {suggestions.map((item, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-[#E7E7F5] bg-white p-5 space-y-3 shadow-[0_4px_20px_rgba(17,21,47,0.03)]"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5525E8]">
                  <Sparkles className="w-3.5 h-3.5" />
                  {item.target_section}
                </span>
                <span className="text-[11px] font-medium text-[#85869B]">{item.title}</span>
              </div>

              <p className="text-xs text-[#475569]">{item.instruction}</p>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 text-xs text-[#15162B] font-mono">
                {item.example_text}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleAccept(idx, item.example_text)}
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    decisions[idx] === "accepted"
                      ? "bg-emerald-600 text-white"
                      : "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  {decisions[idx] === "accepted" ? "Accepted" : "Accept"}
                </button>
                <button
                  type="button"
                  onClick={() => handleReject(idx)}
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    decisions[idx] === "rejected"
                      ? "bg-slate-600 text-white"
                      : "bg-slate-50 text-[#85869B] border border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  <X className="w-3.5 h-3.5" />
                  {decisions[idx] === "rejected" ? "Rejected" : "Reject"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
