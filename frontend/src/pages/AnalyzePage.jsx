import { Sparkles, ShieldCheck } from "lucide-react";
import UploadForm from "../components/UploadForm";
import ResumeScanner from "../components/ResumeScanner";

export default function AnalyzePage({ onAnalyze, loading, scanningData, error, sampleData, onFillSample }) {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600">
            <ShieldCheck className="w-4 h-4" />
            ATS &amp; NLP Resume Checker
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            Check Your Resume Match Score
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Upload your PDF or paste resume text with a target job description to generate a full diagnostic report.
          </p>
        </div>

        {!loading && (
          <button
            type="button"
            onClick={onFillSample}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:border-blue-400 hover:text-blue-600 transition cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-orange-500" />
            Fill Sample Data
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 font-medium">
          {error}
        </div>
      )}

      {loading ? (
        <ResumeScanner
          resumeFile={scanningData?.resumeFile}
          resumeText={scanningData?.resumeText}
        />
      ) : (
        <UploadForm onAnalyze={onAnalyze} loading={loading} sampleData={sampleData} />
      )}
    </div>
  );
}
