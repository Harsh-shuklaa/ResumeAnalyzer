import { useState } from "react";
import { Compass, FileUp, Plus, Trash2, AlertCircle } from "lucide-react";
import { analyzeMultiJd } from "../services/api";

export default function BestJobPage() {
  const [resumeFile, setResumeFile] = useState(null);
  const [resumeText, setResumeText] = useState("");
  const [jobs, setJobs] = useState([
    { title: "ML / Data Scientist", text: "" },
    { title: "MERN Full Stack Developer", text: "" },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const updateJob = (idx, field, val) => {
    setJobs((prev) => prev.map((j, i) => (i === idx ? { ...j, [field]: val } : j)));
  };

  const addJob = () => {
    if (jobs.length < 5) {
      setJobs((prev) => [...prev, { title: `Target Role #${prev.length + 1}`, text: "" }]);
    }
  };

  const removeJob = (idx) => {
    if (jobs.length > 1) {
      setJobs((prev) => prev.filter((_, i) => i !== idx));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await analyzeMultiJd({
        resumeFile,
        resumeText,
        jobDescriptions: jobs,
      });
      setResult(data);
    } catch (err) {
      setError(err.message || "Failed to compare job descriptions.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-semibold text-blue-700 mb-3">
          <Compass className="w-3.5 h-3.5" />
          1 Resume vs. Multiple Job Descriptions
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          Best Job For My Resume
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Compare your resume against up to 5 job descriptions to see where your selection chance
          is highest.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-5 cursor-pointer hover:border-blue-500 transition">
            <FileUp className="w-7 h-7 text-blue-600 mb-2" />
            <span className="text-sm font-semibold text-slate-800">
              {resumeFile ? resumeFile.name : "Upload PDF Resume (Optional if pasting text)"}
            </span>
            <input
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
            />
          </label>

          <textarea
            rows={4}
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="Or paste your resume text here..."
            className="w-full rounded-2xl border border-slate-300 bg-slate-50 p-3 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Job Descriptions to Compare</h2>
            {jobs.length < 5 && (
              <button
                type="button"
                onClick={addJob}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Another JD
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {jobs.map((job, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2.5"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={job.title}
                    onChange={(e) => updateJob(idx, "title", e.target.value)}
                    placeholder="Job Title"
                    className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                  {jobs.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeJob(idx)}
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <textarea
                  rows={4}
                  value={job.text}
                  onChange={(e) => updateJob(idx, "text", e.target.value)}
                  placeholder="Paste job description..."
                  className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-800 focus:outline-none focus:border-blue-500"
                />
              </div>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-40 cursor-pointer"
        >
          <Compass className="w-4 h-4" />
          {loading ? "Comparing Jobs..." : "Find Best Job Match"}
        </button>
      </form>

      {error && (
        <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      {result && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-slate-900">
            Ranked Job Matches ({result.total_jobs})
          </h2>
          <div className="space-y-3">
            {result.jobs.map((job) => (
              <div
                key={job.rank}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <span className="text-xs font-bold text-blue-600">#{job.rank} Best Fit</span>
                  <h3 className="text-base font-bold text-slate-900">{job.title}</h3>
                  {job.missing_required_skills?.length > 0 && (
                    <p className="text-xs text-rose-700 mt-1">
                      Missing Required: {job.missing_required_skills.join(", ")}
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <p className="font-mono-num text-2xl font-extrabold text-emerald-600">
                    {job.overall_match_score}%
                  </p>
                  <p className="text-xs text-slate-500">
                    Chance: {job.selection_chance_pct}% ({job.tier})
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
