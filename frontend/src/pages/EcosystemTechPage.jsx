import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, BookOpen, ChevronDown, ChevronRight, Code2, ExternalLink } from "lucide-react";
import { fetchEcosystemTechDetail } from "../services/api";

export default function EcosystemTechPage() {
  const { slug, techSlug } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedPhases, setExpandedPhases] = useState({ 0: true });

  useEffect(() => {
    setLoading(true);
    setError("");
    fetchEcosystemTechDetail(slug, techSlug)
      .then((res) => {
        setData(res);
        setExpandedPhases({ 0: true });
      })
      .catch((err) => setError(err?.response?.data?.message || err.message || "Technology not found."))
      .finally(() => setLoading(false));
  }, [slug, techSlug]);

  if (loading) {
    return <div className="h-64 rounded-2xl border border-[#23252A] bg-[#17191C] animate-pulse" />;
  }

  if (error || !data?.subject) {
    return (
      <div className="rounded-2xl border border-[#23252A] bg-[#17191C] p-8 text-center space-y-3 text-[#F3F4F6]">
        <p className="text-sm font-semibold text-white">{error || "Technology not found."}</p>
        <Link to={`/languages/${slug}`} className="inline-flex items-center gap-1 text-xs text-[#D4A853]">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to {slug.toUpperCase()} Sheet
        </Link>
      </div>
    );
  }

  const { subject, phases = [] } = data;

  return (
    <div className="space-y-6 text-[#F3F4F6]">
      <div className="flex items-center gap-2 text-xs text-[#8E929B]">
        <Link to="/languages" className="hover:text-white">Languages</Link>
        <span>/</span>
        <Link to={`/languages/${slug}`} className="hover:text-white uppercase">{slug}</Link>
        <span>/</span>
        <span className="text-white font-semibold">{subject.name}</span>
      </div>

      {/* Hero */}
      <div className="rounded-2xl border border-[#23252A] bg-[#17191C] p-6 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold text-white">{subject.name}</h1>
              <span className="rounded-md border border-[#2F3238] bg-[#111214] px-2.5 py-0.5 text-[11px] font-semibold text-[#D4A853]">
                {subject.entityType}
              </span>
              <span className="rounded-md border border-[#2F3238] bg-[#111214] px-2.5 py-0.5 text-[11px] text-[#9CA3AF]">
                {subject.ecosystemCategory}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#9CA3AF] mt-2">{subject.description}</p>
            <p className="text-[11px] text-[#8E929B] mt-2">
              Platform Support: <span className="text-[#D1D5DB]">{subject.platformSupport}</span>
            </p>
          </div>

          {subject.officialDocsUrl && (
            <a
              href={subject.officialDocsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#2F3238] bg-[#111214] px-3.5 py-2 text-xs font-semibold text-[#D1D5DB] hover:text-white"
            >
              Official Docs <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>

      {/* Phases -> Modules -> Topics & Lessons */}
      {phases.length === 0 ? (
        <div className="rounded-2xl border border-[#23252A] bg-[#17191C] p-6 text-xs text-[#9CA3AF] space-y-2">
          <p className="font-semibold text-white">Curriculum In Progress</p>
          <p>
            {subject.name} ({subject.entityType}) is registered in the C Ecosystem Inventory under{" "}
            <strong>{subject.ecosystemCategory}</strong>. Admins can add phases, lessons, and projects via{" "}
            <Link to="/admin/subjects" className="text-[#D4A853] underline">
              Master Subject Library
            </Link>
            .
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {phases.map((phase, pIdx) => {
            const pOpen = !!expandedPhases[pIdx];
            return (
              <div key={phase._id || pIdx} className="rounded-2xl border border-[#23252A] bg-[#17191C] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setExpandedPhases((prev) => ({ ...prev, [pIdx]: !prev[pIdx] }))}
                  className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#1B1D21] cursor-pointer"
                >
                  <div>
                    <h2 className="text-sm sm:text-base font-bold text-white">{phase.title}</h2>
                    <p className="text-[11px] text-[#8E929B] mt-0.5">{phase.description}</p>
                  </div>
                  {pOpen ? (
                    <ChevronDown className="w-4 h-4 text-[#8E929B]" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-[#8E929B]" />
                  )}
                </button>

                {pOpen && (
                  <div className="border-t border-[#23252A] p-4 space-y-4 bg-[#111214]">
                    {(phase.modules || []).map((mod) => (
                      <div key={mod._id} className="space-y-3">
                        <p className="text-xs font-bold text-[#D4A853]">{mod.title}</p>
                        {(mod.topics || []).map((topic) => (
                          <div key={topic._id} className="rounded-xl border border-[#23252A] bg-[#17191C] p-4 space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                                <BookOpen className="w-4 h-4 text-[#D4A853]" /> {topic.title}
                              </h3>
                              <span className="rounded-md border border-[#2F3238] bg-[#111214] px-2 py-0.5 text-[10px] text-[#9CA3AF]">
                                {topic.difficulty} • ~{topic.estimatedMinutes}m
                              </span>
                            </div>

                            {topic.lessons?.[0] && (
                              <div className="space-y-3 text-xs">
                                <p className="text-[#D1D5DB] leading-relaxed">{topic.lessons[0].detailedTheory}</p>
                                {topic.lessons[0].codeExamples?.[0]?.code && (
                                  <div className="rounded-xl border border-[#26282C] bg-[#111214] p-3.5 space-y-1.5">
                                    <p className="text-[11px] font-semibold text-[#8E929B] flex items-center gap-1.5">
                                      <Code2 className="w-3.5 h-3.5" /> Compilable C Example
                                    </p>
                                    <pre className="font-mono text-xs text-[#E5E7EB] overflow-x-auto whitespace-pre-wrap">
                                      {topic.lessons[0].codeExamples[0].code}
                                    </pre>
                                  </div>
                                )}
                                {topic.lessons[0].dryRun && (
                                  <p className="text-[11px] text-[#9CA3AF]">
                                    <strong className="text-[#D4A853]">Execution Flow:</strong> {topic.lessons[0].dryRun}
                                  </p>
                                )}
                              </div>
                            )}

                            {topic.resources?.length > 0 && (
                              <div className="flex flex-wrap gap-2 pt-1">
                                {topic.resources.map((r) => (
                                  <a
                                    key={r._id}
                                    href={r.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 rounded-lg border border-[#2F3238] bg-[#111214] px-2.5 py-1 text-[11px] text-[#D1D5DB] hover:text-white"
                                  >
                                    {r.title} <ExternalLink className="w-3 h-3" />
                                  </a>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
