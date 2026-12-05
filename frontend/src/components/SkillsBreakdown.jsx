import { useState } from "react";
import { CheckCircle2, AlertTriangle, Layers, Copy, Check, CircleDashed } from "lucide-react";

const STANDARD_SECTIONS = ["summary", "experience", "skills", "education", "projects"];

export default function SkillsBreakdown({ report }) {
  const matched = report.matched_skills || [];
  const missing = report.missing_skills || [];
  const missingPrefSet = new Set(report.missing_preferred_skills || []);
  const topKeywords = report.top_matching_keywords || [];
  const sections = report.sections_found || [];
  const [tab, setTab] = useState("all"); // 'all' | 'matched' | 'missing'
  const [copiedSkill, setCopiedSkill] = useState("");
  const [copiedAll, setCopiedAll] = useState(false);

  const totalSkills = matched.length + missing.length;
  const matchPercent = totalSkills > 0 ? Math.round((matched.length / totalSkills) * 100) : 0;

  const handleCopySkill = (skill) => {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(skill).then(() => {
      setCopiedSkill(skill);
      setTimeout(() => setCopiedSkill(""), 1500);
    });
  };

  const handleCopyAllMissing = () => {
    if (!navigator.clipboard || missing.length === 0) return;
    navigator.clipboard.writeText(missing.join(", ")).then(() => {
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 1800);
    });
  };

  const lowerSections = sections.map((s) => s.toLowerCase());
  const extraSections = sections.filter((s) => !STANDARD_SECTIONS.includes(s.toLowerCase()));

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6 shadow-[0_14px_40px_rgba(15,23,42,0.06)]">
      {/* Header + Segmented Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Skills Gap Matrix</h3>
          {totalSkills > 0 && (
            <p className="text-xs text-slate-500 mt-0.5">
              <span className="font-mono-num font-bold text-blue-600">
                {matched.length} of {totalSkills}
              </span>{" "}
              job description skills detected ({matchPercent}% coverage)
            </p>
          )}
        </div>

        <div className="flex rounded-xl bg-slate-100 p-1 text-xs border border-slate-200">
          {[
            { id: "all", label: `All (${totalSkills})` },
            { id: "matched", label: `Matched (${matched.length})` },
            { id: "missing", label: `Missing (${missing.length})` },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                tab === item.id
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Segmented Ratio Bar */}
      {totalSkills > 0 && (
        <div className="space-y-1.5">
          <div className="h-3 w-full rounded-full bg-rose-100 overflow-hidden flex border border-slate-200/70">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 via-teal-500 to-blue-600 transition-all duration-700 ease-out"
              style={{ width: `${matchPercent}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] font-medium text-slate-500">
            <span className="text-emerald-700">{matched.length} Matched</span>
            <span className="text-rose-600">{missing.length} Missing</span>
          </div>
        </div>
      )}

      {/* Matched Skills */}
      {(tab === "all" || tab === "matched") && (
        <div>
          <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 mb-3">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Matched Skills ({matched.length})
          </h4>
          {matched.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {matched.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-800"
                >
                  <Check className="w-3 h-3 text-emerald-600" />
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500">No overlapping skills detected from taxonomy.</p>
          )}
        </div>
      )}

      {/* Missing Skills */}
      {(tab === "all" || tab === "missing") && (
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-700">
              <AlertTriangle className="w-4 h-4 text-rose-600" />
              Missing Skills from Job Description ({missing.length})
            </h4>
            {missing.length > 0 && (
              <button
                type="button"
                onClick={handleCopyAllMissing}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 transition cursor-pointer"
              >
                {copiedAll ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-600" />
                    Copied All!
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    Copy All Missing
                  </>
                )}
              </button>
            )}
          </div>
          {missing.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {missing.map((skill) => {
                const isCopied = copiedSkill === skill;
                const isPreferred = missingPrefSet.has(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => handleCopySkill(skill)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                      isPreferred
                        ? "bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100 hover:border-amber-300"
                        : "bg-rose-50 border-rose-200 text-rose-800 hover:bg-rose-100 hover:border-rose-300"
                    }`}
                    title={isPreferred ? "Nice-to-have skill (click to copy)" : "Required skill (click to copy)"}
                  >
                    {skill}
                    {isPreferred && (
                      <span className="text-[10px] font-medium opacity-75">(bonus)</span>
                    )}
                    {isCopied ? (
                      <Check className="w-3 h-3 text-emerald-600" />
                    ) : (
                      <Copy className="w-3 h-3 opacity-50" />
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-emerald-700 font-medium">
              Great! No missing skills detected.
            </p>
          )}
        </div>
      )}

      {/* Top TF-IDF Keywords */}
      {topKeywords.length > 0 && (
        <div className="pt-4 border-t border-slate-100">
          <h4 className="text-xs font-bold uppercase tracking-wider text-blue-700 mb-3">
            Top TF-IDF Keywords Driving Match
          </h4>
          <div className="flex flex-wrap gap-2">
            {topKeywords.map((kw) => (
              <span
                key={kw.term}
                className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-semibold text-blue-800"
              >
                {kw.term}
                <span className="text-[11px] font-mono-num text-blue-600">+{kw.contribution}%</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Resume Structure Completeness Checklist */}
      <div className="pt-4 border-t border-slate-100">
        <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
          <Layers className="w-4 h-4 text-blue-600" />
          Resume Section Completeness ({sections.length} Detected)
        </h4>
        <div className="flex flex-wrap gap-2">
          {STANDARD_SECTIONS.map((sec) => {
            const found = lowerSections.includes(sec);
            return (
              <span
                key={sec}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium capitalize ${
                  found
                    ? "border-emerald-200 bg-emerald-50/70 text-emerald-800"
                    : "border-slate-200 bg-slate-50 text-slate-400"
                }`}
              >
                {found ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <CircleDashed className="w-3.5 h-3.5 text-slate-400" />
                )}
                {sec}
              </span>
            );
          })}
          {extraSections.map((sec) => (
            <span
              key={sec}
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/70 px-3 py-1.5 text-xs font-medium capitalize text-blue-800"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
              {sec}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
