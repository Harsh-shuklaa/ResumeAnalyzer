import { Link } from "react-router-dom";
import {
  ShieldCheck,
  Sparkles,
  BarChart3,
  CheckCircle2,
  AlertTriangle,
  FileUp,
  Cpu,
  ListChecks,
  Briefcase,
} from "lucide-react";

export default function HomePage({ onTrySample }) {
  return (
    <div className="bg-gradient-to-b from-blue-50/70 via-white to-[#f8fafc]">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-xs font-semibold text-blue-700">
            <ShieldCheck className="w-4 h-4 text-blue-600" />
            AI-Powered ATS &amp; NLP Resume Scorer
          </div>

          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.12]">
            Beat the ATS &amp; Land More Interviews.
          </h1>

          <p className="text-base text-slate-600 leading-relaxed max-w-xl">
            Upload your resume and target job description. Our custom{" "}
            <span className="font-semibold text-slate-800">TF-IDF Cosine Similarity</span>{" "}
            &amp; <span className="font-semibold text-slate-800">Logistic Regression</span>{" "}
            engine scores your fit and pinpoints missing skills in seconds.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <Link
              to="/analyze"
              className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 hover:bg-orange-600 transition"
            >
              <Sparkles className="w-4 h-4" />
              Analyze My Resume
            </Link>
            <button
              type="button"
              onClick={onTrySample}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 shadow-sm hover:border-blue-400 hover:text-blue-600 transition cursor-pointer"
            >
              <BarChart3 className="w-4 h-4 text-blue-600" />
              Try Sample Report
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-2 text-xs font-medium text-slate-500">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Instant ATS Keyword Match
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              100% Local ML Processing
            </span>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-[0_20px_50px_rgba(15,23,42,0.08)] space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Live Sample Report
                </p>
                <h2 className="text-lg font-bold text-slate-900">ATS Diagnostic Summary</h2>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-semibold text-blue-700">
                <Briefcase className="w-3.5 h-3.5" />
                Machine Learning Engineer (72%)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
              <div className="sm:col-span-5 flex justify-center">
                <div className="relative w-32 h-32 flex items-center justify-center">
                  <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
                    <circle cx="60" cy="60" r="48" stroke="#e2e8f0" strokeWidth="10" fill="transparent" />
                    <circle
                      cx="60"
                      cy="60"
                      r="48"
                      stroke="#059669"
                      strokeWidth="10"
                      strokeLinecap="round"
                      fill="transparent"
                      strokeDasharray={2 * Math.PI * 48}
                      strokeDashoffset={2 * Math.PI * 48 * 0.16}
                    />
                  </svg>
                  <div className="absolute text-center">
                    <span className="font-mono-num text-2xl font-extrabold text-slate-900">
                      84%
                    </span>
                    <p className="text-[11px] font-semibold text-emerald-600">Strong Fit</p>
                  </div>
                </div>
              </div>

              <div className="sm:col-span-7 space-y-4">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-slate-600">TF-IDF Cosine Similarity</span>
                    <span className="font-mono-num font-bold text-slate-900">78.4%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full w-[78%] rounded-full bg-emerald-600" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-slate-600">Role Classification Confidence</span>
                    <span className="font-mono-num font-bold text-blue-600">72% Match</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full w-[72%] rounded-full bg-blue-600" />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Matched Skills
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {["Python", "PyTorch", "NLP", "FastAPI", "Docker"].map((s) => (
                    <span
                      key={s}
                      className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-medium text-emerald-800"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
                  Missing Skills
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {["Kubernetes", "Kubeflow", "CI/CD"].map((s) => (
                    <span
                      key={s}
                      className="rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-xs font-medium text-rose-800"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-slate-200/80 bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
              How It Works
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1.5">
              Three Steps to an Interview-Ready Resume
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: "Step 01",
                title: "1. Upload Resume & JD",
                desc: "Drop your PDF resume or paste text alongside the target job description for instant extraction.",
                icon: FileUp,
                iconBg: "bg-blue-50 text-blue-600 border-blue-100",
                badgeBg: "bg-blue-50 text-blue-700",
              },
              {
                step: "Step 02",
                title: "2. ML & TF-IDF Scoring",
                desc: "Our NLP pipeline computes TF-IDF Cosine Similarity and Logistic Regression role fit in real time.",
                icon: Cpu,
                iconBg: "bg-emerald-50 text-emerald-600 border-emerald-100",
                badgeBg: "bg-emerald-50 text-emerald-700",
              },
              {
                step: "Step 03",
                title: "3. Fix Skill Gaps",
                desc: "Review missing high-impact keywords and tailor your bullet points to pass automated ATS filters.",
                icon: ListChecks,
                iconBg: "bg-orange-50 text-orange-600 border-orange-100",
                badgeBg: "bg-orange-50 text-orange-700",
              },
            ].map(({ step, title, desc, icon: Icon, iconBg, badgeBg }) => (
              <div
                key={step}
                className="rounded-2xl border border-slate-200 bg-slate-50/50 p-6 space-y-4 hover:shadow-md transition"
              >
                <div className="flex items-center justify-between">
                  <div className={`p-2.5 rounded-xl border ${iconBg}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${badgeBg}`}>
                    {step}
                  </span>
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">{title}</h3>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
