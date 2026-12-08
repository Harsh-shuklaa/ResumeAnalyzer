import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Code2, Search, Clock, BookOpen, Layers, ArrowRight, Flame } from "lucide-react";
import { fetchProgrammingLanguages } from "../services/api";

const FILTERS = [
  { id: "all", label: "All Languages" },
  { id: "beginner", label: "Beginner Friendly" },
  { id: "intermediate", label: "Intermediate" },
  { id: "advanced", label: "Advanced" },
  { id: "popular", label: "Most Popular" },
  { id: "continue", label: "Continue Learning" },
];

export default function ProgrammingLanguagesPage() {
  const [languages, setLanguages] = useState([]);
  const [filter, setFilter] = useState("all");
  const [searchQ, setSearchQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    fetchProgrammingLanguages({ q: searchQ || undefined, filter })
      .then((res) => {
        if (!cancelled) setLanguages(res.languages || []);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err?.response?.data?.message || err.message || "Failed to load programming languages.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [filter, searchQ]);

  return (
    <div className="space-y-6 text-[#F3F4F6]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Code2 className="w-6 h-6 text-[#D4A853]" /> Programming Languages
          </h1>
          <p className="text-xs text-[#8E929B] mt-1">
            Structured, language-specific curricula from fundamentals to advanced internals. Frameworks are kept separate.
          </p>
        </div>
        <div className="rounded-xl border border-[#23252A] bg-[#17191C] px-4 py-2 text-right">
          <p className="text-[11px] text-[#8E929B]">Supported Languages</p>
          <p className="font-mono-num text-lg font-bold text-white">{languages.length}</p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="rounded-2xl border border-[#23252A] bg-[#17191C] p-4 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-2.5" />
          <input
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
            placeholder="Search programming languages (e.g., Java, Python, Rust, Go)..."
            className="w-full rounded-xl border border-[#26282C] bg-[#111214] pl-9 pr-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-[#3F4451]"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer transition ${
                filter === f.id
                  ? "bg-[#26282C] text-white border border-[#3F4451]"
                  : "border border-[#23252A] bg-[#111214] text-[#9CA3AF] hover:text-white"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-800/60 bg-[#17191C] px-4 py-3 text-xs text-rose-300">
          {error}
        </div>
      )}

      {/* Languages Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-52 rounded-2xl border border-[#23252A] bg-[#17191C] animate-pulse" />
          ))}
        </div>
      ) : languages.length === 0 ? (
        <div className="rounded-2xl border border-[#23252A] bg-[#17191C] p-10 text-center space-y-2">
          <Code2 className="w-8 h-8 text-[#8E929B] mx-auto" />
          <p className="text-sm font-semibold text-white">No matching programming languages</p>
          <p className="text-xs text-[#8E929B]">Try clearing your search or selecting &quot;All Languages&quot;.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {languages.map((lang) => (
            <div
              key={lang.slug}
              className="rounded-2xl border border-[#23252A] bg-[#17191C] p-5 flex flex-col justify-between gap-4 hover:border-[#3A3E46] transition"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl border border-[#2F3238] bg-[#111214] flex items-center justify-center font-mono text-xs font-extrabold text-[#D4A853]">
                      {lang.shortCode}
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-white flex items-center gap-1.5">
                        {lang.name}
                        {lang.isPopular && (
                          <Flame className="w-3.5 h-3.5 text-[#D4A853]" title="Popular" />
                        )}
                      </h2>
                      <p className="text-[11px] text-[#8E929B]">{lang.difficulty} • 3 Levels</p>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-[#9CA3AF] leading-relaxed line-clamp-2">
                  {lang.description}
                </p>

                <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#8E929B]">
                  <span className="inline-flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5" /> {lang.modulesCount} Modules
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5" /> {lang.lessonsCount} Lessons
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> ~{lang.estimatedHours}h
                  </span>
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-[#23252A]">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#8E929B]">Progress</span>
                    <span className="font-mono-num text-white font-semibold">{lang.progressPct || 0}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#111214] overflow-hidden">
                    <div
                      className="h-full bg-[#2563EB] rounded-full transition-all"
                      style={{ width: `${lang.progressPct || 0}%` }}
                    />
                  </div>
                </div>

                <Link
                  to={`/languages/${lang.slug}`}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white transition"
                >
                  {lang.progressPct > 0 ? "Continue Learning" : `Start ${lang.name}`}{" "}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
