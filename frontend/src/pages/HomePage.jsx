import { Link } from "react-router-dom";
import {
  Sparkles,
  ArrowRight,
  FileText,
  Briefcase,
  BarChart2,
  Map,
} from "lucide-react";

export default function HomePage({ onTrySample }) {
  return (
    <div className="min-h-screen bg-[#F7F7FF] text-[#15162B]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-[#E7E7F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#5525E8] flex items-center justify-center shadow-sm">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="text-base font-bold tracking-tight text-[#15162B]">
              SmartHire AI
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#85869B]">
            <a href="#features" className="hover:text-[#15162B] transition">
              Features
            </a>
            <Link to="/how-it-works" className="hover:text-[#15162B] transition">
              How it Works
            </Link>
            <a href="#testimonials" className="hover:text-[#15162B] transition">
              Testimonials
            </a>
            <Link to="/model-lab" className="hover:text-[#15162B] transition">
              ML Lab
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="hidden sm:inline-flex text-sm font-semibold text-[#15162B] hover:text-[#5525E8] px-3 py-1.5"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center justify-center rounded-xl bg-[#5525E8] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm hover:bg-[#461bc9] transition"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-6">
            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.08] text-[#15162B]">
              Your Career,{" "}
              <span className="text-[#5525E8] block sm:inline">Decoded.</span>
            </h1>
            <p className="text-base sm:text-lg text-[#85869B] max-w-xl leading-relaxed">
              Understand your potential. Find the right opportunities. Build a career that stands out.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                to="/analyze"
                className="inline-flex items-center gap-2 rounded-xl bg-[#5525E8] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#5525E8]/25 hover:bg-[#461bc9] transition"
              >
                Analyze My Resume
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={onTrySample}
                className="inline-flex items-center gap-2 rounded-xl border border-[#E7E7F5] bg-white px-5 py-3.5 text-sm font-semibold text-[#15162B] shadow-xs hover:border-[#7562F5] transition cursor-pointer"
              >
                Explore Features
              </button>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <div className="flex -space-x-2">
                {["HS", "AR", "PK", "NM"].map((init) => (
                  <div
                    key={init}
                    className="w-8 h-8 rounded-full border-2 border-white bg-gradient-to-br from-[#5525E8] to-[#7562F5] text-white text-[10px] font-bold flex items-center justify-center"
                  >
                    {init}
                  </div>
                ))}
              </div>
              <div>
                <p className="text-xs font-bold text-[#15162B]">50K+</p>
                <p className="text-[11px] text-[#85869B]">Job Seekers Trust SmartHire</p>
              </div>
            </div>
          </div>

          {/* Right Floating Preview Card (Exact Reference Layout) */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-[#E7E7F5] bg-white p-6 shadow-[0_20px_50px_rgba(85,37,232,0.08)] space-y-5">
              <div className="flex items-center gap-3 pb-4 border-b border-[#F1F1FA]">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#5525E8] to-[#7562F5] text-white font-bold text-xs flex items-center justify-center">
                  HS
                </div>
                <div>
                  <p className="text-sm font-bold text-[#15162B]">Harsh Shukla</p>
                  <p className="text-xs text-[#85869B]">MERN Stack Developer</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                {/* Circular Score */}
                <div className="sm:col-span-5 flex flex-col items-center justify-center rounded-2xl bg-[#F7F7FF] p-4 border border-[#E7E7F5]">
                  <div className="relative w-28 h-28 flex items-center justify-center">
                    <svg className="w-28 h-28 -rotate-90" viewBox="0 0 112 112">
                      <circle cx="56" cy="56" r="46" stroke="#E7E7F5" strokeWidth="9" fill="none" />
                      <circle
                        cx="56"
                        cy="56"
                        r="46"
                        stroke="#10B981"
                        strokeWidth="9"
                        strokeLinecap="round"
                        fill="none"
                        strokeDasharray={2 * Math.PI * 46}
                        strokeDashoffset={2 * Math.PI * 46 * (1 - 0.82)}
                      />
                    </svg>
                    <div className="absolute text-center">
                      <span className="font-mono-num text-2xl font-extrabold text-[#15162B]">82</span>
                      <span className="block text-[10px] text-[#85869B]">/100</span>
                    </div>
                  </div>
                  <p className="text-xs font-bold text-[#15162B] mt-2">Resume Score</p>
                </div>

                {/* Right Metrics */}
                <div className="sm:col-span-7 space-y-4">
                  <div className="rounded-xl border border-[#E7E7F5] p-3.5">
                    <div className="flex justify-between text-xs font-semibold text-[#15162B] mb-2">
                      <span>Job Readiness</span>
                      <span className="font-mono-num text-[#5525E8]">76%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#EFEFFF] overflow-hidden">
                      <div className="h-full w-[76%] rounded-full bg-gradient-to-r from-[#5525E8] to-[#7562F5]" />
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#E7E7F5] p-3.5 space-y-2">
                    <p className="text-xs font-semibold text-[#15162B]">Recommended Roles</p>
                    {[
                      { role: "React Developer", pct: "92%" },
                      { role: "Frontend Developer", pct: "88%" },
                      { role: "Full Stack Developer", pct: "85%" },
                    ].map((r) => (
                      <div key={r.role} className="flex justify-between text-xs">
                        <span className="text-[#85869B]">{r.role}</span>
                        <span className="font-mono-num font-bold text-[#15162B]">{r.pct}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Bottom Feature Cards */}
        <div id="features" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-12">
          {[
            {
              title: "Resume Analysis",
              desc: "Get detailed insights",
              icon: FileText,
              to: "/analyze",
            },
            {
              title: "Job Matching",
              desc: "Find your perfect fit",
              icon: Briefcase,
              to: "/job-matching",
            },
            {
              title: "Skill Gap Analysis",
              desc: "Know what to learn",
              icon: BarChart2,
              to: "/skill-gap",
            },
            {
              title: "Career Roadmap",
              desc: "Plan your growth",
              icon: Map,
              to: "/roadmap",
            },
          ].map(({ title, desc, icon: Icon, to }) => (
            <Link
              key={title}
              to={to}
              className="rounded-2xl border border-[#E7E7F5] bg-white p-5 flex items-center gap-4 shadow-[0_6px_24px_rgba(17,21,47,0.04)] hover:border-[#7562F5] transition"
            >
              <div className="w-10 h-10 rounded-xl bg-[#EFEFFF] text-[#5525E8] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#15162B]">{title}</h3>
                <p className="text-xs text-[#85869B]">{desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              quote:
                "SmartHire AI flagged the exact missing backend skills in my resume. I fixed 3 bullets and landed 2 interviews the same week.",
              name: "Rohan Verma",
              role: "MERN Stack Developer",
            },
            {
              quote:
                "The 30-day roadmap and skill gap matrix turned my vague preparation into a clear weekly checklist.",
              name: "Ananya Sharma",
              role: "Data Analyst",
            },
            {
              quote:
                "Being able to see my real ATS score and track applications in one Kanban board saved me hours every week.",
              name: "Kabir Patel",
              role: "Frontend Engineer",
            },
          ].map((t) => (
            <div
              key={t.name}
              className="rounded-2xl border border-[#E7E7F5] bg-white p-6 shadow-xs space-y-3"
            >
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">“{t.quote}”</p>
              <div>
                <p className="text-xs font-bold text-[#15162B]">{t.name}</p>
                <p className="text-[11px] text-[#85869B]">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E7E7F5] bg-white py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-xs text-[#85869B]">
          <span>© 2026 SmartHire AI – Career Intelligence Platform</span>
          <span>Powered by Custom ML, TF-IDF &amp; Logistic Regression</span>
        </div>
      </footer>
    </div>
  );
}
