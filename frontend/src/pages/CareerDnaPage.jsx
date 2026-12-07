import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Dna,
  ShieldAlert,
  Github,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Target,
  Sparkles,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
} from "recharts";
import { fetchCareerDna, updateTargetRole } from "../services/api";

const STATUS_BADGE = {
  Strong: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Moderate: "bg-amber-50 text-amber-800 border-amber-200",
  Gap: "bg-rose-50 text-rose-700 border-rose-200",
};

const RADAR_SHORT_LABELS = {
  "Programming Fundamentals": "Programming",
  "DSA & Problem Solving": "DSA",
  "Project Experience": "Projects",
  "Database Knowledge": "Databases",
  "CS Fundamentals": "CS Core",
  "Practical Dev & Tools": "Dev Tools",
};

const CATEGORIES = ["All", "Languages", "Frameworks", "Databases", "Tools"];

export default function CareerDnaPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingRole, setSavingRole] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("All");

  const loadDna = () => {
    setLoading(true);
    setError("");
    fetchCareerDna()
      .then((res) => setData(res))
      .catch((err) => setError(err?.response?.data?.message || err.message || "Failed to load Career DNA."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadDna();
  }, []);

  const handleRoleChange = async (role) => {
    setSavingRole(true);
    setError("");
    try {
      const updated = await updateTargetRole(role);
      setData(updated);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Failed to update target role.");
    } finally {
      setSavingRole(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="h-14 rounded-2xl bg-white border border-[#E7E7F5] animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-white border border-[#E7E7F5] animate-pulse" />
          ))}
        </div>
        <div className="h-72 rounded-2xl bg-white border border-[#E7E7F5] animate-pulse" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center space-y-3">
        <XCircle className="w-9 h-9 text-rose-500 mx-auto" />
        <h2 className="text-base font-bold text-[#15162B]">Could not load Career DNA</h2>
        <p className="text-xs text-[#85869B]">{error}</p>
        <button
          type="button"
          onClick={loadDna}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#5525E8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#461bc9]"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Retry
        </button>
      </div>
    );
  }

  if (!data?.hasResume) {
    return (
      <div className="rounded-2xl border border-[#E7E7F5] bg-white p-10 text-center space-y-4">
        <Dna className="w-10 h-10 text-[#5525E8] mx-auto" />
        <h1 className="text-xl font-bold text-[#15162B]">No Resume Found for Career DNA</h1>
        <p className="text-xs text-[#85869B] max-w-md mx-auto">
          Upload your PDF or DOCX resume first so we can extract your languages, frameworks,
          databases, projects, and run an honest Career Reality Check.
        </p>
        <Link
          to="/analyze"
          className="inline-flex items-center gap-2 rounded-xl bg-[#5525E8] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#461bc9]"
        >
          Upload Resume <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  const profile = data.profile;
  const radarData = (profile.realityCheck || []).map((r) => ({
    area: RADAR_SHORT_LABELS[r.area] || r.area.split(" ")[0],
    score: r.score,
  }));

  const allSkills = profile.skillProficiency || [];
  const filteredSkills =
    selectedCategory === "All"
      ? allSkills
      : allSkills.filter((s) => s.category === selectedCategory);

  const roleFitPct = data.roleFitPct ?? 0;
  const overallDnaScore =
    data.overallDnaScore ??
    (profile.realityCheck?.length
      ? Math.round(
          profile.realityCheck.reduce((sum, r) => sum + r.score, 0) / profile.realityCheck.length
        )
      : 0);

  return (
    <div className="space-y-6">
      {/* Header + Target Role Selector */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-[#15162B]">Career DNA &amp; Reality Check</h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#EFEFFF] px-2.5 py-0.5 text-[11px] font-semibold text-[#5525E8]">
              <Sparkles className="w-3 h-3" /> Evidence-Based
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#85869B] mt-0.5">
            Your developer profile built from real resume skills, project evidence &amp; GitHub activity.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white border border-[#E7E7F5] rounded-xl px-3 py-1.5">
          <Target className="w-4 h-4 text-[#5525E8]" />
          <span className="text-xs font-semibold text-[#85869B]">Target Role:</span>
          <select
            disabled={savingRole}
            value={data.targetRole}
            onChange={(e) => handleRoleChange(e.target.value)}
            className="bg-transparent text-xs font-bold text-[#15162B] focus:outline-none cursor-pointer"
          >
            {(data.availableRoles || []).map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Top DNA Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[#E7E7F5] bg-white p-5 shadow-[0_4px_20px_rgba(17,21,47,0.03)]">
          <p className="text-xs text-[#85869B]">Primary Domain</p>
          <p className="text-base font-bold text-[#15162B] mt-1">{profile.primaryDomain}</p>
          <p className="text-[11px] text-[#5525E8] mt-1">Secondary: {profile.secondaryDomain}</p>
        </div>

        <div className="rounded-2xl border border-[#E7E7F5] bg-white p-5 shadow-[0_4px_20px_rgba(17,21,47,0.03)]">
          <p className="text-xs text-[#85869B]">Target Role Fit</p>
          <div className="flex items-baseline gap-2 mt-1">
            <p className="font-mono-num text-2xl font-extrabold text-[#15162B]">{roleFitPct}%</p>
            <span className="text-[11px] text-[#85869B]">
              ({(data.matchedRoleSkills || []).length} core matched)
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-[#EFEFFF] overflow-hidden mt-2">
            <div className="h-full rounded-full bg-[#5525E8]" style={{ width: `${roleFitPct}%` }} />
          </div>
        </div>

        <div className="rounded-2xl border border-[#E7E7F5] bg-white p-5 shadow-[0_4px_20px_rgba(17,21,47,0.03)]">
          <p className="text-xs text-[#85869B]">DNA Reality Score</p>
          <p className="font-mono-num text-2xl font-extrabold text-[#15162B] mt-1">
            {overallDnaScore} <span className="text-xs font-medium text-[#85869B]">/100</span>
          </p>
          <p className="text-[11px] text-emerald-700 font-medium mt-1 truncate">
            {profile.experienceLevel} • {data.parsedData?.education?.[0] || "Parsed profile"}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E7E7F5] bg-white p-5 shadow-[0_4px_20px_rgba(17,21,47,0.03)]">
          <p className="text-xs text-[#85869B] flex items-center gap-1.5">
            <Github className="w-3.5 h-3.5" /> GitHub Activity
          </p>
          {data.githubSummary ? (
            <>
              <p className="text-base font-bold text-[#15162B] mt-1">
                {data.githubSummary.publicRepos} Public Repos
              </p>
              <a
                href={`https://github.com/${data.githubSummary.username}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5525E8] hover:underline mt-0.5"
              >
                @{data.githubSummary.username} <ExternalLink className="w-3 h-3" />
              </a>
            </>
          ) : (
            <div className="mt-1.5 space-y-1">
              <p className="text-xs text-[#85869B]">No GitHub link in resume.</p>
              <Link to="/projects" className="text-[11px] font-semibold text-[#5525E8] hover:underline">
                Analyze a Repo →
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Visual Skill Map + Skill Proficiency */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 rounded-2xl border border-[#E7E7F5] bg-white p-6 space-y-2 shadow-[0_4px_20px_rgba(17,21,47,0.03)]">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#15162B]">6-Pillar Readiness Radar</h2>
            <span className="text-[11px] text-[#85869B]">0 – 100 scale</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#E7E7F5" />
                <PolarAngleAxis dataKey="area" tick={{ fontSize: 11, fill: "#475569" }} />
                <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                <Tooltip formatter={(val) => [`${val}/100`, "Pillar Score"]} />
                <Radar
                  dataKey="score"
                  stroke="#5525E8"
                  fill="#5525E8"
                  fillOpacity={0.25}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          {profile.strongestSkills?.length > 0 && (
            <div className="pt-2 border-t border-[#E7E7F5]">
              <p className="text-[11px] text-[#85869B]">
                <strong className="text-[#15162B]">Top Strengths:</strong>{" "}
                <span className="capitalize">{profile.strongestSkills.join(", ")}</span>
              </p>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-[#E7E7F5] bg-white p-6 space-y-4 shadow-[0_4px_20px_rgba(17,21,47,0.03)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#15162B]">
              Skill Proficiency Map ({filteredSkills.length})
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                    selectedCategory === cat
                      ? "bg-[#5525E8] text-white"
                      : "bg-[#F7F7FF] text-[#85869B] hover:text-[#15162B]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {filteredSkills.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-1">
              {filteredSkills.map((s) => (
                <div key={s.skill} className="rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] p-3 space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-[#15162B] capitalize">{s.skill}</span>
                    <span className="font-mono-num text-[11px] font-semibold text-[#5525E8]">
                      {s.level}% • <span className="text-[#85869B] font-normal">{s.category}</span>
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white overflow-hidden">
                    <div className="h-full rounded-full bg-[#5525E8]" style={{ width: `${s.level}%` }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#85869B] py-6 text-center">
              No skills detected in {selectedCategory}.
            </p>
          )}

          {profile.weakestSkills?.length > 0 && (
            <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-rose-800">
                <strong>Missing Core Skills for {data.targetRole}:</strong>{" "}
                <span className="capitalize">{profile.weakestSkills.join(", ")}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  to="/roadmap"
                  className="rounded-lg bg-white border border-rose-200 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
                >
                  Learn in Roadmap →
                </Link>
                <Link
                  to="/interview"
                  className="rounded-lg bg-[#5525E8] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#461bc9]"
                >
                  Practice Interview →
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Career Reality Check (6 Evidence-Based Pillars) */}
      <div className="space-y-3">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-[#15162B]">
            <ShieldAlert className="w-4 h-4 text-[#5525E8]" />
            Honest Career Reality Check
          </h2>
          <p className="text-xs text-[#85869B] mt-0.5">
            Every score below is backed by direct evidence found (or missing) in your resume.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(profile.realityCheck || []).map((item) => (
            <div
              key={item.area}
              className="rounded-2xl border border-[#E7E7F5] bg-white p-5 space-y-2.5 shadow-[0_4px_20px_rgba(17,21,47,0.03)]"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#15162B]">{item.area}</h3>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                    STATUS_BADGE[item.status] || STATUS_BADGE.Moderate
                  }`}
                >
                  {item.status === "Strong" && <CheckCircle2 className="w-3 h-3" />}
                  {item.status === "Moderate" && <AlertTriangle className="w-3 h-3" />}
                  {item.status === "Gap" && <XCircle className="w-3 h-3" />}
                  {item.score}% • {item.status}
                </span>
              </div>
              <p className="text-xs text-[#475569]">
                <strong>Evidence:</strong> {item.evidence}
              </p>
              <p className="text-xs text-[#5525E8] font-medium">{item.recommendation}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
