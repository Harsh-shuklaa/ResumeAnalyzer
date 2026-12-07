import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, AlertCircle, XCircle } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from "recharts";
import { fetchSkillGap } from "../services/api";

export default function SkillGapPage({ activeReport }) {
  const [dbGap, setDbGap] = useState(null);

  useEffect(() => {
    fetchSkillGap()
      .then((res) => {
        if (res) setDbGap(res);
      })
      .catch(() => {});
  }, []);

  const matched = activeReport?.matched_skills || dbGap?.matched || [];
  const missingReq = activeReport?.missing_required_skills || dbGap?.missing || [];
  const missingPref = activeReport?.missing_preferred_skills || dbGap?.needsImprovement || [];

  const total = matched.length + missingReq.length + missingPref.length;
  const pct = total > 0 ? Math.round((matched.length / total) * 100) : 0;

  const radius = 44;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (pct / 100) * circ;

  const rows = [
    ...matched.map((s) => ({ skill: s, status: "Matched" })),
    ...missingPref.map((s) => ({ skill: s, status: "Learn" })),
    ...missingReq.map((s) => ({ skill: s, status: "Missing" })),
  ];

  const priorities = [...missingReq, ...missingPref].slice(0, 4);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#15162B]">Skill Gap Analysis</h1>
        <p className="text-xs sm:text-sm text-[#85869B] mt-0.5">
          Discover what skills you&apos;re missing and what to learn next.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Skills Overview Circular Chart */}
        <div className="lg:col-span-4 rounded-2xl border border-[#E7E7F5] bg-white p-6 shadow-[0_4px_20px_rgba(17,21,47,0.03)] space-y-5">
          <h2 className="text-sm font-bold text-[#15162B]">Skills Overview</h2>

          <div className="flex justify-center">
            <div className="relative w-32 h-32 flex items-center justify-center">
              <svg className="w-32 h-32 -rotate-90" viewBox="0 0 104 104">
                <circle cx="52" cy="52" r={radius} stroke="#E7E7F5" strokeWidth="9" fill="none" />
                <circle
                  cx="52"
                  cy="52"
                  r={radius}
                  stroke="#5525E8"
                  strokeWidth="9"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={circ}
                  strokeDashoffset={offset}
                />
              </svg>
              <div className="absolute text-center">
                <span className="font-mono-num text-2xl font-extrabold text-[#15162B]">{pct}%</span>
                <span className="block text-[10px] text-[#85869B]">Overall Match</span>
              </div>
            </div>
          </div>

          <div className="h-32 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[
                  { name: "Matched", count: matched.length, fill: "#10B981" },
                  { name: "Missing", count: missingReq.length, fill: "#EF4444" },
                  { name: "Learn", count: missingPref.length, fill: "#F59E0B" },
                ]}
              >
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#85869B" }} axisLine={false} tickLine={false} />
                <YAxis hide allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  <Cell fill="#10B981" />
                  <Cell fill="#EF4444" />
                  <Cell fill="#F59E0B" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-[#F1F1FA] text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[#475569]">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Matched
              </span>
              <span className="font-mono-num font-bold text-[#15162B]">{matched.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[#475569]">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Missing
              </span>
              <span className="font-mono-num font-bold text-[#15162B]">{missingReq.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[#475569]">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Need Improvement
              </span>
              <span className="font-mono-num font-bold text-[#15162B]">{missingPref.length}</span>
            </div>
          </div>
        </div>

        {/* Middle: Required vs Your Skills Table */}
        <div className="lg:col-span-4 rounded-2xl border border-[#E7E7F5] bg-white p-6 shadow-[0_4px_20px_rgba(17,21,47,0.03)] space-y-4">
          <h2 className="text-sm font-bold text-[#15162B]">Required vs Your Skills</h2>
          <div className="divide-y divide-[#F1F1FA]">
            {rows.slice(0, 8).map((row) => (
              <div key={row.skill} className="py-2.5 flex items-center justify-between text-xs">
                <span className="font-medium text-[#15162B] capitalize">{row.skill}</span>
                {row.status === "Matched" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                    <CheckCircle2 className="w-3 h-3" /> Matched
                  </span>
                )}
                {row.status === "Learn" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                    <AlertCircle className="w-3 h-3" /> Learn
                  </span>
                )}
                {row.status === "Missing" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700">
                    <XCircle className="w-3 h-3" /> Missing
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right: Learning Priorities */}
        <div className="lg:col-span-4 rounded-2xl border border-[#E7E7F5] bg-white p-6 shadow-[0_4px_20px_rgba(17,21,47,0.03)] space-y-5">
          <h2 className="text-sm font-bold text-[#15162B]">Learning Priorities</h2>
          <div className="space-y-3">
            {priorities.map((skill, idx) => (
              <div
                key={skill}
                className="flex items-center gap-3 rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] px-3.5 py-2.5"
              >
                <span className="w-6 h-6 rounded-full bg-[#5525E8] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <span className="text-xs font-semibold text-[#15162B] capitalize">{skill}</span>
              </div>
            ))}
          </div>

          <Link
            to="/roadmap"
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#5525E8] px-4 py-3 text-xs font-semibold text-white hover:bg-[#461bc9] transition"
          >
            View Learning Plan
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
