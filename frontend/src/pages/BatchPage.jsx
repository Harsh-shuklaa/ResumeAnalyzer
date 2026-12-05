import { useState } from "react";
import { Link } from "react-router-dom";
import { FileUp, Trophy, ArrowRight, AlertCircle } from "lucide-react";
import { analyzeBatchResumes } from "../services/api";

export default function BatchPage({ onBatchComplete }) {
  const [files, setFiles] = useState([]);
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (files.length === 0 || jobDescription.trim().length < 20) return;
    setLoading(true);
    setError("");
    try {
      const data = await analyzeBatchResumes({ files, jobDescription });
      setResult(data);
      if (onBatchComplete) await onBatchComplete();
    } catch (err) {
      setError(err.message || "Batch ranking failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-semibold text-blue-700 mb-3">
          <Trophy className="w-3.5 h-3.5" />
          Recruiter Batch Mode
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          Multi-Resume Batch Ranker
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Upload multiple PDF resumes at once to rank candidates using TF-IDF Cosine Similarity,
          LSA Semantic Similarity, and Weighted Required Skill Match.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-5"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 cursor-pointer hover:border-blue-500 transition">
            <FileUp className="w-8 h-8 text-blue-600 mb-2" />
            <span className="text-sm font-semibold text-slate-800">
              {files.length > 0
                ? `${files.length} PDF file(s) selected`
                : "Click to select multiple PDF resumes"}
            </span>
            <span className="text-xs text-slate-500 mt-1">
              {files.length > 0
                ? files.map((f) => f.name).join(", ")
                : "Select 2 or more PDF files"}
            </span>
            <input
              type="file"
              accept=".pdf,application/pdf"
              multiple
              className="hidden"
              onChange={(e) => setFiles(Array.from(e.target.files || []))}
            />
          </label>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Target Job Description
            </label>
            <textarea
              rows={5}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description (required & preferred skills)..."
              className="w-full rounded-2xl border border-slate-300 bg-slate-50 p-3.5 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || files.length === 0 || jobDescription.trim().length < 20}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
        >
          <Trophy className="w-4 h-4" />
          {loading ? "Ranking Candidates..." : "Rank Candidates"}
        </button>
      </form>

      {error && (
        <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {result && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              Ranked Candidates ({result.total_processed})
            </h2>
            {result.skipped?.length > 0 && (
              <span className="text-xs text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full">
                {result.skipped.length} file(s) skipped
              </span>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-3 pr-4">Rank</th>
                  <th className="py-3 pr-4">Resume</th>
                  <th className="py-3 pr-4">Predicted Role</th>
                  <th className="py-3 pr-4">Overall</th>
                  <th className="py-3 pr-4">TF-IDF</th>
                  <th className="py-3 pr-4">LSA Semantic</th>
                  <th className="py-3 pr-4">Skills</th>
                  <th className="py-3">Report</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {result.candidates.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="py-3.5 pr-4 font-bold text-blue-600">#{c.rank}</td>
                    <td className="py-3.5 pr-4 font-medium text-slate-900">{c.filename}</td>
                    <td className="py-3.5 pr-4 text-slate-700">
                      {c.predicted_role}{" "}
                      <span className="text-xs text-slate-400">({c.role_confidence}%)</span>
                    </td>
                    <td className="py-3.5 pr-4 font-bold text-emerald-600">
                      {c.overall_match_score}%
                    </td>
                    <td className="py-3.5 pr-4 text-slate-600">{c.cosine_similarity_score}%</td>
                    <td className="py-3.5 pr-4 text-slate-600">{c.semantic_similarity_score}%</td>
                    <td className="py-3.5 pr-4 text-slate-600">{c.skill_match_score}%</td>
                    <td className="py-3.5">
                      <Link
                        to={`/report/${c.id}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                      >
                        View <ArrowRight className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
