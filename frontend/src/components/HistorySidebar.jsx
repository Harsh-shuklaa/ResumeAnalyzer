import { useState } from "react";
import { History, Trash2, Search } from "lucide-react";

function getScorePillClass(score) {
  if (score >= 70) return "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";
  if (score >= 45) return "bg-amber-500/15 text-amber-300 border-amber-500/30";
  return "bg-rose-500/15 text-rose-300 border-rose-500/30";
}

export default function HistorySidebar({ items, activeId, onSelect, onDelete }) {
  const [query, setQuery] = useState("");

  const filtered = items.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      (item.filename || "").toLowerCase().includes(q) ||
      (item.predicted_role || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="rounded-2xl border border-white/10 bg-[#131b2e]/90 p-5 space-y-3.5 shadow-2xl">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
          <History className="w-4 h-4 text-indigo-400" />
          Recent Analyses
        </h2>
        <span className="font-mono-num text-[11px] text-slate-400">
          {items.length} saved
        </span>
      </div>

      {items.length > 0 && (
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by filename or role..."
            className="w-full rounded-xl border border-white/10 bg-[#060e20]/80 pl-8 pr-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:border-indigo-500 focus:outline-none transition"
          />
        </div>
      )}

      {items.length === 0 ? (
        <p className="text-xs text-slate-400 py-2">
          No saved analyses yet. Run your first resume check!
        </p>
      ) : filtered.length === 0 ? (
        <p className="text-xs text-slate-500 py-2">No matching records for "{query}".</p>
      ) : (
        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
          {filtered.map((item) => {
            const score = Math.round(item.overall_match_score ?? 0);
            return (
              <div
                key={item.id}
                onClick={() => onSelect(item.id)}
                className={`flex items-center justify-between gap-2 rounded-xl border p-3 cursor-pointer transition ${
                  activeId === item.id
                    ? "border-indigo-500/70 bg-indigo-500/10"
                    : "border-white/5 bg-[#060e20]/60 hover:border-white/15"
                }`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-200 truncate">
                    {item.filename}
                  </p>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">
                    {item.predicted_role}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`font-mono-num rounded-full border px-2 py-0.5 text-[11px] font-semibold ${getScorePillClass(
                      score
                    )}`}
                  >
                    {score}%
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(item.id);
                    }}
                    className="p-1.5 rounded-md text-slate-500 hover:text-rose-400 hover:bg-white/5 transition"
                    title="Delete record"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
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
