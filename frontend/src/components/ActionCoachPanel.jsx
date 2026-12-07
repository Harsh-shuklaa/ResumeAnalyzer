import { useState } from "react";
import {
  TrendingUp,
  AlertOctagon,
  Wrench,
  Copy,
  Check,
  Sparkles,
  FileCheck2,
  FileWarning,
} from "lucide-react";

const TIER_STYLES = {
  "Strong Fit": "bg-emerald-50 border-emerald-200 text-emerald-700",
  Competitive: "bg-blue-50 border-blue-200 text-blue-700",
  Borderline: "bg-amber-50 border-amber-200 text-amber-800",
  Low: "bg-rose-50 border-rose-200 text-rose-700",
};

const PRIORITY_STYLES = {
  Critical: "bg-rose-100 text-rose-700 border-rose-200",
  High: "bg-amber-100 text-amber-800 border-amber-200",
  Recommended: "bg-blue-100 text-blue-700 border-blue-200",
};

export default function ActionCoachPanel({ report, onAcceptSuggestion }) {
  const profile = report?.career_profile;
  const verdict = report?.shortlist_verdict;
  const actionPlan = report?.action_plan || [];
  const audit = report?.sentence_audit;
  const [copiedIdx, setCopiedIdx] = useState(null);
  const [decisions, setDecisions] = useState({}); // { idx: 'accepted' | 'rejected' }

  if (!verdict && actionPlan.length === 0 && !profile) return null;

  const handleCopy = (text, idx) => {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(text).then(() => {
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1600);
    });
  };

  return (
    <div className="space-y-6">
      {/* 0. Where Do I Stand? Career Profile */}
      {profile && (
        <div className="rounded-3xl border border-blue-200/80 bg-gradient-to-br from-white to-blue-50/40 p-6 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-3">
            Where Do I Stand? — Your Career Profile
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-white border border-slate-200 p-3.5">
              <p className="text-[11px] font-semibold text-slate-400 uppercase">Current Level</p>
              <p className="text-sm font-bold text-slate-900 mt-0.5">{profile.current_level}</p>
            </div>
            <div className="rounded-2xl bg-white border border-slate-200 p-3.5">
              <p className="text-[11px] font-semibold text-slate-400 uppercase">Strongest Domain</p>
              <p className="text-sm font-bold text-slate-900 mt-0.5 truncate">
                {profile.strongest_domain}
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-slate-200 p-3.5">
              <p className="text-[11px] font-semibold text-slate-400 uppercase">Best Matching Role</p>
              <p className="text-sm font-bold text-blue-600 mt-0.5 truncate">
                {profile.best_matching_role}
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-slate-200 p-3.5">
              <p className="text-[11px] font-semibold text-slate-400 uppercase">Est. Role Fit</p>
              <p className="font-mono-num text-sm font-extrabold text-emerald-600 mt-0.5">
                {profile.estimated_job_match}% ({profile.skills_identified} skills)
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 1. Shortlist Chance Verdict + Counterfactual What-If Simulator */}
      {verdict && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                ATS Selection &amp; Shortlist Chance
              </p>
              <div className="flex flex-wrap items-center gap-3 mt-1.5">
                <span className="font-mono-num text-3xl sm:text-4xl font-extrabold text-slate-900">
                  {verdict.selection_chance_pct}%
                </span>
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-bold ${
                    TIER_STYLES[verdict.tier] || TIER_STYLES.Borderline
                  }`}
                >
                  {verdict.tier}
                </span>
              </div>
            </div>

            {verdict.simulated_skills_added?.length > 0 &&
              verdict.potential_score_pct > report.overall_match_score && (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 max-w-md">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                    <TrendingUp className="w-4 h-4 text-emerald-600" />
                    ML Score Simulator (What-If)
                  </p>
                  <p className="text-xs text-emerald-900 mt-1 leading-relaxed">
                    Adding{" "}
                    <span className="font-semibold">
                      {verdict.simulated_skills_added.slice(0, 4).join(", ")}
                    </span>{" "}
                    raises your estimated match from{" "}
                    <span className="font-bold">{report.overall_match_score}%</span> →{" "}
                    <span className="font-bold text-emerald-700">
                      ~{verdict.potential_score_pct}% ({verdict.potential_tier})
                    </span>
                  </p>
                </div>
              )}
          </div>

          {verdict.top_blockers?.length > 0 && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-4 space-y-1.5">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-700">
                <AlertOctagon className="w-4 h-4" />
                Why Your Score Isn&apos;t Higher Yet
              </p>
              <ul className="list-disc list-inside text-xs text-rose-900 space-y-1">
                {verdict.top_blockers.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* 2. Where & How to Fix Your Resume */}
      {actionPlan.length > 0 && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Wrench className="w-5 h-5 text-blue-600" />
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Where &amp; How to Fix Your Resume
              </h3>
              <p className="text-xs text-slate-500">
                Exact sections to update and ready-to-copy templates based on this job description
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {actionPlan.map((step, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 rounded-lg px-2.5 py-0.5">
                      Section: {step.target_section}
                    </span>
                    <span
                      className={`text-[11px] font-bold rounded-full border px-2.5 py-0.5 ${
                        PRIORITY_STYLES[step.priority] || PRIORITY_STYLES.Recommended
                      }`}
                    >
                      {step.priority}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">{step.title}</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">{step.instruction}</p>
                </div>

                {step.example_text && (
                  <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                        <Sparkles className="w-3 h-3 text-blue-600" />
                        Ready-to-Use Example
                      </span>
                      <div className="flex items-center gap-2">
                        {onAcceptSuggestion && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setDecisions((d) => ({ ...d, [idx]: "accepted" }));
                                onAcceptSuggestion(step.example_text);
                              }}
                              className={`rounded-md px-2 py-0.5 text-[11px] font-semibold border cursor-pointer ${
                                decisions[idx] === "accepted"
                                  ? "bg-emerald-600 text-white border-emerald-600"
                                  : "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                              }`}
                            >
                              {decisions[idx] === "accepted" ? "Accepted" : "Accept"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setDecisions((d) => ({ ...d, [idx]: "rejected" }))}
                              className={`rounded-md px-2 py-0.5 text-[11px] font-semibold border cursor-pointer ${
                                decisions[idx] === "rejected"
                                  ? "bg-slate-600 text-white border-slate-600"
                                  : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                              }`}
                            >
                              {decisions[idx] === "rejected" ? "Dismissed" : "Reject"}
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => handleCopy(step.example_text, idx)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                        >
                          {copiedIdx === idx ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-600" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              Copy
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-slate-800 font-mono whitespace-pre-wrap leading-relaxed">
                      {step.example_text}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Sentence-Level Resume Audit */}
      {audit && (audit.strongest_lines?.length > 0 || audit.weak_lines?.length > 0) && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2.5">
            <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
              <FileCheck2 className="w-4 h-4" />
              Strongest JD-Aligned Resume Lines
            </h4>
            {audit.strongest_lines?.length > 0 ? (
              <ul className="space-y-2">
                {audit.strongest_lines.map((item, i) => (
                  <li
                    key={i}
                    className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 text-xs text-slate-800 flex items-start justify-between gap-3"
                  >
                    <span>{item.text}</span>
                    <span className="shrink-0 font-mono-num font-bold text-emerald-700">
                      {item.score}%
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500">No strong JD-matching bullets detected yet.</p>
            )}
          </div>

          <div className="space-y-2.5">
            <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-700">
              <FileWarning className="w-4 h-4" />
              Generic Lines (0% JD Match — Consider Rewriting)
            </h4>
            {audit.weak_lines?.length > 0 ? (
              <ul className="space-y-2">
                {audit.weak_lines.map((item, i) => (
                  <li
                    key={i}
                    className="rounded-xl border border-amber-200 bg-amber-50/50 p-3 text-xs text-slate-800"
                  >
                    {item.text}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-emerald-700 font-medium">
                All detected bullets align with JD terminology!
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
