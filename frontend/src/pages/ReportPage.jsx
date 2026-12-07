import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Download,
  Plus,
  FileText,
  Printer,
  Briefcase,
  Target,
  CheckCircle2,
  Layers,
} from "lucide-react";
import MatchGauge from "../components/MatchGauge";
import SkillsBreakdown from "../components/SkillsBreakdown";
import InsightsPanel from "../components/InsightsPanel";
import ActionCoachPanel from "../components/ActionCoachPanel";
import LiveResumeEditor from "../components/LiveResumeEditor";
import CareerPrepPanel from "../components/CareerPrepPanel";
import { createApplication, fetchAnalysisById } from "../services/api";

function ReportSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-24 rounded-2xl border border-slate-200 bg-white" />
        ))}
      </div>
      <div className="rounded-3xl border border-slate-200 bg-white p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-5 flex flex-col items-center gap-4">
          <div className="w-44 h-44 rounded-full border-8 border-slate-200 bg-slate-50" />
          <div className="h-5 w-24 rounded-full bg-slate-200" />
        </div>
        <div className="md:col-span-7 space-y-4">
          <div className="h-5 w-48 rounded bg-slate-200" />
          <div className="h-12 w-full rounded-2xl bg-slate-100" />
          <div className="h-12 w-full rounded-2xl bg-slate-100" />
          <div className="h-12 w-full rounded-2xl bg-slate-100" />
        </div>
      </div>
      <div className="rounded-3xl border border-slate-200 bg-white p-8 h-52" />
    </div>
  );
}

export default function ReportPage({
  activeReport,
  previousScore,
  onReAnalyze,
  loading: reAnalyzing,
}) {
  const { id } = useParams();
  const [report, setReport] = useState(
    activeReport && String(activeReport.id) === String(id) ? activeReport : null
  );
  const [loading, setLoading] = useState(!report);
  const [error, setError] = useState("");
  const [acceptedAdditions, setAcceptedAdditions] = useState("");
  const [trackedSaved, setTrackedSaved] = useState(false);

  useEffect(() => {
    if (activeReport && String(activeReport.id) === String(id)) {
      setReport(activeReport);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError("");
    fetchAnalysisById(id)
      .then((record) => {
        if (!cancelled) {
          setReport({ id: record.id, filename: record.filename, ...record.report });
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Could not load analysis report.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, activeReport]);

  const handleExport = () => {
    if (!report) return;
    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(report.filename || "resume-analysis").replace(/\.pdf$/i, "")}-report.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const matchedCount = (report?.matched_skills || []).length;
  const totalSkillCount = matchedCount + (report?.missing_skills || []).length;
  const topRole = report?.predicted_roles?.[0]?.category || "—";
  const sectionsCount = (report?.sections_found || []).length;
  const overallScore = Math.round(report?.overall_match_score ?? 0);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3">
          <Link
            to="/history"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:border-slate-300 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Saved Reports
          </Link>
          {report?.filename && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <FileText className="w-3.5 h-3.5 text-blue-600" />
              <span className="truncate max-w-[220px] sm:max-w-xs text-slate-800 font-semibold">
                {report.filename}
              </span>
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => window.print()}
            disabled={!report}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-blue-400 hover:text-blue-600 disabled:opacity-40 transition cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print / PDF
          </button>
          <button
            type="button"
            onClick={handleExport}
            disabled={!report}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-blue-400 hover:text-blue-600 disabled:opacity-40 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export JSON
          </button>
          <Link
            to="/analyze"
            className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-orange-600 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            New Analysis
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <ReportSkeleton />
      ) : report ? (
        <div className="space-y-6">
          {/* Executive KPI Summary Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex items-center gap-3.5">
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 shrink-0">
                <Target className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  ATS Match
                </p>
                <p className="font-mono-num text-xl font-extrabold text-slate-900">
                  {overallScore}%
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex items-center gap-3.5">
              <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 shrink-0">
                <Briefcase className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Top Role Fit
                </p>
                <p className="text-sm font-bold text-slate-900 truncate" title={topRole}>
                  {topRole}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex items-center gap-3.5">
              <div className="p-2.5 rounded-xl bg-teal-50 border border-teal-100 text-teal-600 shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Skills Matched
                </p>
                <p className="font-mono-num text-xl font-extrabold text-slate-900">
                  {matchedCount}
                  <span className="text-xs font-medium text-slate-400">/{totalSkillCount}</span>
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex items-center gap-3.5">
              <div className="p-2.5 rounded-xl bg-orange-50 border border-orange-100 text-orange-600 shrink-0">
                <Layers className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Sections Found
                </p>
                <p className="font-mono-num text-xl font-extrabold text-slate-900">
                  {sectionsCount}
                </p>
              </div>
            </div>
          </div>

          {previousScore !== null && previousScore !== undefined && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-xs sm:text-sm font-semibold text-emerald-800 flex items-center justify-between">
              <span>
                Score updated after your edits: {previousScore}% →{" "}
                <strong>{report.overall_match_score}%</strong>
              </span>
              <span className="font-mono-num">
                {report.overall_match_score >= previousScore
                  ? `+${(report.overall_match_score - previousScore).toFixed(1)}%`
                  : `${(report.overall_match_score - previousScore).toFixed(1)}%`}
              </span>
            </div>
          )}

          <ActionCoachPanel
            report={report}
            onAcceptSuggestion={(text) =>
              setAcceptedAdditions((prev) => (prev ? `${prev}\n${text}` : text))
            }
          />
          {onReAnalyze && (
            <LiveResumeEditor
              initialResumeText={
                acceptedAdditions
                  ? `${report.resume_text || ""}\n${acceptedAdditions}`.trim()
                  : report.resume_text || ""
              }
              initialJobDescription={report.job_description || ""}
              onReAnalyze={(payload) => onReAnalyze(payload, report.overall_match_score)}
              loading={reAnalyzing}
            />
          )}
          <div className="flex justify-end print:hidden">
            <button
              type="button"
              disabled={trackedSaved}
              onClick={async () => {
                await createApplication({
                  company_name: "Target Company",
                  job_role: topRole,
                  applied_date: new Date().toISOString().slice(0, 10),
                  resume_version: report.filename || "Resume.pdf",
                  match_score: report.overall_match_score || 0,
                  status: "Applied",
                });
                setTrackedSaved(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-60 cursor-pointer"
            >
              <Briefcase className="w-3.5 h-3.5" />
              {trackedSaved ? "Saved to Job Tracker!" : "Save to Job Tracker"}
            </button>
          </div>
          <MatchGauge report={report} />

          {report.eligibility && (
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Experience Eligibility
                </p>
                <p className="text-sm font-semibold text-slate-900">
                  Resume:{" "}
                  {report.eligibility.resume_years !== null
                    ? `${report.eligibility.resume_years}+ yrs`
                    : "Not specified"}{" "}
                  • JD Requirement:{" "}
                  {report.eligibility.jd_min_years !== null
                    ? `${report.eligibility.jd_min_years}+ yrs`
                    : "Not specified"}
                </p>
                <span
                  className={`inline-block mt-2 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    report.eligibility.experience_met
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {report.eligibility.experience_met
                    ? "Meets Experience Requirement"
                    : "Below JD Experience Target"}
                </span>
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Education Detected
                </p>
                <p className="text-sm font-semibold text-slate-900">
                  Resume:{" "}
                  {report.eligibility.resume_degrees?.length
                    ? report.eligibility.resume_degrees.join(", ")
                    : "Not specified"}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  JD Mentioned:{" "}
                  {report.eligibility.jd_degrees?.length
                    ? report.eligibility.jd_degrees.join(", ")
                    : "None specified"}
                </p>
              </div>
            </div>
          )}

          <SkillsBreakdown report={report} />
          <CareerPrepPanel report={report} />
          <InsightsPanel insights={report.insights} />
        </div>
      ) : null}
    </div>
  );
}
