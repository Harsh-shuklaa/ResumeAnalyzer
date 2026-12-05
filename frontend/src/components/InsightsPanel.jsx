import { useState } from "react";
import { ThumbsUp, AlertCircle, Lightbulb, CheckSquare, Square } from "lucide-react";

export default function InsightsPanel({ insights }) {
  const [completed, setCompleted] = useState({});

  if (!insights) return null;

  const suggestions = insights.suggestions || [];
  const doneCount = suggestions.filter((_, idx) => completed[idx]).length;

  const toggleSuggestion = (idx) => {
    setCompleted((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const groups = [
    {
      title: "Strengths",
      items: insights.strengths || [],
      icon: ThumbsUp,
      color: "text-emerald-700",
      topBorder: "border-t-4 border-t-emerald-500",
      iconBg: "bg-emerald-50 border-emerald-200 text-emerald-600",
      dot: "bg-emerald-500",
      interactive: false,
    },
    {
      title: "Weaknesses",
      items: insights.weaknesses || [],
      icon: AlertCircle,
      color: "text-amber-700",
      topBorder: "border-t-4 border-t-amber-500",
      iconBg: "bg-amber-50 border-amber-200 text-amber-600",
      dot: "bg-amber-500",
      interactive: false,
    },
    {
      title: "Actionable Fixes",
      items: suggestions,
      icon: Lightbulb,
      color: "text-blue-700",
      topBorder: "border-t-4 border-t-blue-600",
      iconBg: "bg-blue-50 border-blue-200 text-blue-600",
      dot: "bg-blue-600",
      interactive: true,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {groups.map(({ title, items, icon: Icon, color, topBorder, iconBg, dot, interactive }) => (
        <div
          key={title}
          className={`rounded-3xl border border-slate-200 ${topBorder} bg-white p-6 space-y-4 shadow-[0_14px_40px_rgba(15,23,42,0.06)] hover:shadow-[0_18px_45px_rgba(15,23,42,0.09)] transition`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className={`p-2 rounded-xl border ${iconBg}`}>
                <Icon className="w-4 h-4" />
              </div>
              <h3 className={`text-sm font-bold ${color}`}>{title}</h3>
            </div>

            {interactive && items.length > 0 && (
              <span className="font-mono-num rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
                {doneCount}/{items.length}
              </span>
            )}
          </div>

          {items.length > 0 ? (
            <ul className="space-y-2.5 text-xs text-slate-600 leading-relaxed">
              {items.map((text, i) => {
                if (!interactive) {
                  return (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className={`mt-1.5 h-1.5 w-1.5 rounded-full shrink-0 ${dot}`} />
                      <span>{text}</span>
                    </li>
                  );
                }

                const isDone = !!completed[i];
                return (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() => toggleSuggestion(i)}
                      className={`w-full text-left flex items-start gap-2.5 rounded-xl p-2 -mx-2 transition cursor-pointer ${
                        isDone
                          ? "bg-emerald-50/70 text-slate-400 line-through"
                          : "hover:bg-slate-50 text-slate-700"
                      }`}
                    >
                      {isDone ? (
                        <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                      )}
                      <span>{text}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-xs text-slate-400">None flagged.</p>
          )}
        </div>
      ))}
    </div>
  );
}
