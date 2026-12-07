import { useEffect, useState } from "react";
import { Info, Award, Sparkles } from "lucide-react";

export default function MatchGauge({ report }) {
  const targetScore = Math.round(report.overall_match_score ?? 0);
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 650;
    const startTime = performance.now();
    let frameId;

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(start + (targetScore - start) * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [targetScore]);

  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const offset =
    circumference - (Math.min(Math.max(displayScore, 0), 100) / 100) * circumference;

  const tier =
    targetScore >= 70
      ? {
          label: "Strong Fit",
          sub: "High ATS pass probability",
          scoreText: "text-emerald-600",
          stroke: "#059669",
          glow: "drop-shadow(0 0 10px rgba(5, 150, 105, 0.25))",
          badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
          ringBg: "bg-emerald-50/50",
        }
      : targetScore >= 45
      ? {
          label: "Moderate Fit",
          sub: "Add missing keywords to boost",
          scoreText: "text-amber-600",
          stroke: "#d97706",
          glow: "drop-shadow(0 0 10px rgba(217, 119, 6, 0.25))",
          badge: "bg-amber-50 text-amber-700 border-amber-200",
          ringBg: "bg-amber-50/50",
        }
      : {
          label: "Needs Tailoring",
          sub: "Low keyword overlap with JD",
          scoreText: "text-rose-600",
          stroke: "#e11d48",
          glow: "drop-shadow(0 0 10px rgba(225, 29, 72, 0.25))",
          badge: "bg-rose-50 text-rose-700 border-rose-200",
          ringBg: "bg-rose-50/50",
        };

  const cosine = Math.round(report.cosine_similarity_score ?? 0);
  const skillOverlap = Math.round(report.skill_match_score ?? 0);

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-[0_14px_40px_rgba(15,23,42,0.06)]">
      {/* Left: Animated Circular Gauge + Sub-scores */}
      <div className="lg:col-span-5 flex flex-col items-center">
        <div className={`relative w-44 h-44 rounded-full ${tier.ringBg} flex items-center justify-center`}>
          <svg className="w-44 h-44 -rotate-90" viewBox="0 0 152 152">
            <circle
              cx="76"
              cy="76"
              r={radius}
              stroke="#e2e8f0"
              strokeWidth="11"
              fill="transparent"
            />
            <circle
              cx="76"
              cy="76"
              r={radius}
              stroke={tier.stroke}
              strokeWidth="11"
              strokeLinecap="round"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              style={{ filter: tier.glow }}
            />
          </svg>
          <div className="absolute text-center">
            <span className={`font-mono-num text-4xl font-extrabold ${tier.scoreText}`}>
              {displayScore}%
            </span>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-0.5 font-semibold">
              ATS Match
            </p>
          </div>
        </div>

        <div className="mt-3 text-center space-y-1">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-bold ${tier.badge}`}
          >
            <Award className="w-3.5 h-3.5" />
            {tier.label}
          </span>
          <p className="text-xs text-slate-500">{tier.sub}</p>
        </div>

        {/* Sub-metric progress cards */}
        <div className="mt-5 grid grid-cols-3 gap-2.5 w-full max-w-[340px]">
          <div
            className="rounded-2xl bg-slate-50 p-3 border border-slate-200/80 space-y-1.5"
            title="Exact word alignment with the Job Description (TF-IDF Cosine Similarity)"
          >
            <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
              <span>Keywords</span>
              <Info className="w-3 h-3 text-slate-400" />
            </div>
            <p className="font-mono-num text-base font-bold text-blue-600">
              {report.cosine_similarity_score}%
            </p>
            <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-blue-600 transition-all duration-700"
                style={{ width: `${Math.min(Math.max(cosine, 4), 100)}%` }}
              />
            </div>
          </div>

          <div
            className="rounded-2xl bg-slate-50 p-3 border border-slate-200/80 space-y-1.5"
            title="Context & domain topic alignment (LSA Semantic Similarity)"
          >
            <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
              <span>Topic Fit</span>
              <Info className="w-3 h-3 text-slate-400" />
            </div>
            <p className="font-mono-num text-base font-bold text-indigo-600">
              {report.semantic_similarity_score ?? report.cosine_similarity_score}%
            </p>
            <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-700"
                style={{
                  width: `${Math.min(
                    Math.max(Math.round(report.semantic_similarity_score ?? cosine), 4),
                    100
                  )}%`,
                }}
              />
            </div>
          </div>

          <div
            className="rounded-2xl bg-slate-50 p-3 border border-slate-200/80 space-y-1.5"
            title="Percentage of required JD skills found in your resume"
          >
            <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
              <span>Skills</span>
              <Info className="w-3 h-3 text-slate-400" />
            </div>
            <p className="font-mono-num text-base font-bold text-teal-600">
              {report.skill_match_score}%
            </p>
            <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-teal-600 transition-all duration-700"
                style={{ width: `${Math.min(Math.max(skillOverlap, 4), 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Right: Predicted Job Categories */}
      <div className="lg:col-span-7 lg:border-l lg:border-slate-200 lg:pl-8 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Predicted Job Categories
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Logistic Regression Classifier Confidence Ranking
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-1 text-[11px] font-semibold text-blue-700">
            <Sparkles className="w-3 h-3" />
            Top {(report.predicted_roles || []).length} Roles
          </span>
        </div>

        <div className="space-y-3">
          {(report.predicted_roles || []).map((item, idx) => {
            const isTop = idx === 0;
            const barColor = isTop
              ? "bg-gradient-to-r from-blue-600 to-indigo-600"
              : idx === 1
              ? "bg-teal-500"
              : "bg-amber-500";
            return (
              <div
                key={item.category}
                className={`rounded-2xl border p-3.5 transition ${
                  isTop
                    ? "border-blue-200 bg-blue-50/50"
                    : "border-slate-200/80 bg-slate-50/50"
                }`}
              >
                <div className="flex justify-between items-center text-xs mb-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-bold ${
                        isTop
                          ? "bg-blue-600 text-white"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      #{idx + 1}
                    </span>
                    <span className={isTop ? "font-bold text-slate-900 text-sm" : "font-semibold text-slate-700"}>
                      {item.category}
                    </span>
                    {isTop && (
                      <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                        Best Match
                      </span>
                    )}
                  </div>
                  <span className="font-mono-num font-bold text-slate-800">
                    {item.confidence}%
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-white overflow-hidden border border-slate-200/70">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ease-out ${barColor}`}
                    style={{ width: `${Math.min(Math.max(item.confidence, 4), 100)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
