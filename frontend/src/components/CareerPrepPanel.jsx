import { useEffect, useState } from "react";
import { ShieldCheck, Briefcase, Map, HelpCircle, ChevronDown, ChevronUp, CheckSquare, Square } from "lucide-react";

export default function CareerPrepPanel({ report }) {
  const ats = report?.ats_breakdown;
  const recs = report?.job_recommendations || [];
  const roadmap = report?.career_roadmap || [];
  const interview = report?.interview_prep || [];
  const [openHint, setOpenHint] = useState(null);
  const [completedSkills, setCompletedSkills] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("roadmap_progress") || "{}");
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("roadmap_progress", JSON.stringify(completedSkills));
    } catch {
      // ignore storage errors
    }
  }, [completedSkills]);

  const toggleSkillDone = (skill) => {
    setCompletedSkills((prev) => ({ ...prev, [skill]: !prev[skill] }));
  };

  const doneCount = roadmap.filter((r) => completedSkills[r.skill]).length;
  const roadmapPct = roadmap.length > 0 ? Math.round((doneCount / roadmap.length) * 100) : 0;

  if (!ats && recs.length === 0 && roadmap.length === 0 && interview.length === 0) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* 1. 6-Parameter ATS Score Breakdown & Job Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {ats && (
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-blue-600" />
                <h3 className="text-base font-bold text-slate-900">6-Parameter ATS Score</h3>
              </div>
              <span className="font-mono-num text-xl font-extrabold text-blue-600">
                {ats.final_ats_score}/100
              </span>
            </div>

            <div className="space-y-3">
              {ats.parameters.map((p) => (
                <div key={p.name} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium text-slate-700">
                    <span>{p.name}</span>
                    <span className="font-mono-num font-bold">{p.score}/100</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        p.score >= 75
                          ? "bg-emerald-500"
                          : p.score >= 50
                          ? "bg-amber-500"
                          : "bg-rose-500"
                      }`}
                      style={{ width: `${p.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-slate-400">{ats.disclaimer}</p>
          </div>
        )}

        {recs.length > 0 && (
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-blue-600" />
              <h3 className="text-base font-bold text-slate-900">Recommended Job Roles</h3>
            </div>
            <div className="space-y-2.5">
              {recs.map((rec, idx) => (
                <div
                  key={rec.role}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {idx === 0 ? `★ ${rec.role}` : rec.role}
                    </p>
                    {rec.missing_core?.length > 0 && (
                      <p className="text-[11px] text-slate-500 truncate">
                        Learn next: {rec.missing_core.slice(0, 3).join(", ")}
                      </p>
                    )}
                  </div>
                  <span className="font-mono-num text-sm font-extrabold text-blue-600 shrink-0">
                    {rec.match_pct}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 2. Career Learning Roadmap */}
      {roadmap.length > 0 && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Map className="w-5 h-5 text-blue-600" />
              <div>
                <h3 className="text-lg font-bold text-slate-900">Career Learning Roadmap</h3>
                <p className="text-xs text-slate-500">
                  Step-by-step topics and mini-projects to close your skill gaps
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <span className="font-mono-num">
                {doneCount}/{roadmap.length} completed ({roadmapPct}%)
              </span>
              <div className="w-24 h-2 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
                <div
                  className="h-full bg-emerald-500 transition-all"
                  style={{ width: `${roadmapPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {roadmap.map((item) => {
              const isDone = !!completedSkills[item.skill];
              return (
              <div
                key={item.skill}
                className={`rounded-2xl border p-4 space-y-2.5 transition ${
                  isDone ? "border-emerald-300 bg-emerald-50/40" : "border-slate-200 bg-slate-50/70"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => toggleSkillDone(item.skill)}
                    className="flex items-center gap-1.5 text-sm font-bold text-slate-900 capitalize cursor-pointer"
                  >
                    {isDone ? (
                      <CheckSquare className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-400" />
                    )}
                    <span className={isDone ? "line-through text-slate-500" : ""}>
                      {item.skill}
                    </span>
                  </button>
                  <span className="text-[11px] font-semibold rounded-full bg-blue-50 border border-blue-200 text-blue-700 px-2.5 py-0.5">
                    {item.estimated_time}
                  </span>
                </div>
                <ul className="list-disc list-inside text-xs text-slate-600 space-y-1">
                  {item.topics.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
                <div className="rounded-xl bg-white border border-slate-200 p-2.5 text-[11px] text-slate-700">
                  <strong className="text-slate-900">Mini-Project:</strong> {item.mini_project}
                </div>
              </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. Resume-Based Interview Prep */}
      {interview.length > 0 && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-blue-600" />
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Resume-Based Interview Preparation
              </h3>
              <p className="text-xs text-slate-500">
                Questions generated from the exact skills detected in your resume
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {interview.map((qa, idx) => {
              const isOpen = openHint === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 bg-slate-50/60 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenHint(isOpen ? null : idx)}
                    className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-100/70 transition cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="rounded-md bg-blue-100 text-blue-700 px-2 py-0.5 text-[10px] font-bold uppercase shrink-0">
                        {qa.skill}
                      </span>
                      <span className="text-xs sm:text-sm font-semibold text-slate-900">
                        {qa.question}
                      </span>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-3 pt-1 text-xs text-slate-600 border-t border-slate-200/60 bg-white">
                      <strong className="text-slate-800">Key Answer Hint:</strong> {qa.answer_hint}
                    </div>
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
