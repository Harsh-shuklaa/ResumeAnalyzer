import { useState } from "react";
import { Link } from "react-router-dom";
import { Search, Trash2, ArrowUpRight, Plus, History } from "lucide-react";

function getScoreBadge(score) {
  if (score >= 70) return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (score >= 45) return "bg-amber-50 text-amber-700 border-amber-200";
  return "bg-rose-50 text-rose-700 border-rose-200";
}

export default function HistoryPage({ items, onDelete }) {
  const [query, setQuery] = useState("");
  const [tier, setTier] = useState("all");

  const filtered = items.filter((item) => {
    const score = Math.round(item.overall_match_score ?? 0);
    const matchesTier =
      tier === "all" ||
      (tier === "strong" && score >= 70) ||
      (tier === "moderate" && score >= 45 && score < 70) ||
      (tier === "low" && score < 45);

    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      (item.filename || "").toLowerCase().includes(q) ||
      (item.predicted_role || "").toLowerCase().includes(q);

    return matchesTier && matchesQuery;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2.5">
            <History className="w-6 h-6 text-blue-600" />
            Saved Resume Reports
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            All past analyses stored locally in SQLite. Click any report to inspect full skill gaps.
          </p>
        </div>

        <Link
          to="/analyze"
          className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm hover:bg-orange-600 transition"
        >
          <Plus className="w-4 h-4" />
          New Analysis
        </Link>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by filename or predicted role..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none transition"
          />
        </div>

        <div className="flex flex-wrap gap-1.5 text-xs">
          {[
            { id: "all", label: `All (${items.length})` },
            { id: "strong", label: "Strong Fit (70%+)" },
            { id: "moderate", label: "Moderate (45-69%)" },
            { id: "low", label: "Needs Work (<45%)" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTier(tab.id)}
              className={`px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${
                tier === tab.id
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-sm font-semibold text-slate-700">No saved analyses yet.</p>
          <p className="text-xs text-slate-500 mt-1">
            Run your first resume check to see your diagnostic history here.
          </p>
          <Link
            to="/analyze"
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition"
          >
            Check a Resume
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No reports match your current filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => {
            const score = Math.round(item.overall_match_score ?? 0);
            return (
              <div
                key={item.id}
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-blue-300 transition flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-900 truncate">
                      {item.filename}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      {item.predicted_role}
                    </p>
                  </div>
                  <span
                    className={`font-mono-num shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-bold ${getScoreBadge(
                      score
                    )}`}
                  >
                    {score}%
                  </span>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <Link
                    to={`/report/${item.id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
                  >
                    View Full Report
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => onDelete(item.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                    title="Delete record"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
