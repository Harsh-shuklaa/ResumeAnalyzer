import { useEffect, useState } from "react";
import { Edit3, RefreshCw, ChevronDown, ChevronUp } from "lucide-react";

export default function LiveResumeEditor({
  initialResumeText,
  initialJobDescription,
  onReAnalyze,
  loading,
}) {
  const [open, setOpen] = useState(false);
  const [resumeText, setResumeText] = useState(initialResumeText || "");
  const [jobDescription, setJobDescription] = useState(initialJobDescription || "");

  useEffect(() => {
    if (initialResumeText) setResumeText(initialResumeText);
  }, [initialResumeText]);

  useEffect(() => {
    if (initialJobDescription) setJobDescription(initialJobDescription);
  }, [initialJobDescription]);

  const handleRun = (e) => {
    e.preventDefault();
    if (resumeText.trim().length < 30 || jobDescription.trim().length < 20) return;
    onReAnalyze({ resumeFile: null, resumeText, jobDescription });
  };

  return (
    <div className="rounded-3xl border border-blue-200 bg-white shadow-sm overflow-hidden print:hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-slate-50 transition cursor-pointer"
      >
        <div className="flex items-center gap-2.5">
          <Edit3 className="w-4 h-4 text-blue-600" />
          <div>
            <p className="text-sm font-bold text-slate-900">
              Live Resume Editor &amp; Instant Re-Score
            </p>
            <p className="text-xs text-slate-500">
              Apply the Action Coach fixes below and re-run the ML engine to watch your score rise
            </p>
          </div>
        </div>
        {open ? (
          <ChevronUp className="w-4 h-4 text-slate-500" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-500" />
        )}
      </button>

      {open && (
        <form onSubmit={handleRun} className="px-6 pb-6 pt-2 border-t border-slate-100 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">
                Edit Resume Text
              </label>
              <textarea
                rows={7}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste or edit your resume text..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-xs font-mono text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">
                Target Job Description
              </label>
              <textarea
                rows={7}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste target job description..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-xs text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || resumeText.trim().length < 30 || jobDescription.trim().length < 20}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-40 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            {loading ? "Re-Scoring..." : "Re-Analyze & Update Score"}
          </button>
        </form>
      )}
    </div>
  );
}
