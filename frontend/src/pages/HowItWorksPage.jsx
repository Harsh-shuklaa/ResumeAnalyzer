import { Link } from "react-router-dom";
import { FileText, Cpu, BarChart2, Layers, Sparkles } from "lucide-react";

export default function HowItWorksPage() {
  const pillars = [
    {
      title: "1. Local PDF & Text Extraction",
      desc: "Extracts clean text from uploaded PDFs or pasted resumes and identifies standard sections such as Experience, Skills, Education, and Projects.",
      icon: FileText,
      color: "bg-blue-50 text-blue-600 border-blue-100",
    },
    {
      title: "2. TF-IDF Cosine Similarity",
      desc: "Vectorizes both the resume and target job description using TF-IDF weighting to measure lexical and domain relevance between 0% and 100%.",
      icon: BarChart2,
      color: "bg-teal-50 text-teal-600 border-teal-100",
    },
    {
      title: "3. Logistic Regression Role Classifier",
      desc: "Predicts the top matching job categories with calibrated confidence percentages using your trained Scikit-learn classification pipeline.",
      icon: Cpu,
      color: "bg-indigo-50 text-indigo-600 border-indigo-100",
    },
    {
      title: "4. Skill Taxonomy & Actionable Insights",
      desc: "Cross-references detected skills against job requirements to surface matched skills, missing keywords, strengths, weaknesses, and concrete fixes.",
      icon: Layers,
      color: "bg-orange-50 text-orange-600 border-orange-100",
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="inline-block rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-bold text-blue-700">
          ML Pipeline Architecture
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
          How Smart Resume Intelligence Scores Your Resume
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Every analysis runs locally on your FastAPI + Scikit-learn backend — combining statistical NLP with deterministic skill gap detection.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {pillars.map(({ title, desc, icon: Icon, color }) => (
          <div
            key={title}
            className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 shadow-[0_10px_30px_rgba(15,23,42,0.05)]"
          >
            <div className={`inline-flex p-2.5 rounded-xl border ${color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-slate-900">{title}</h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-8 text-center space-y-4">
        <h3 className="font-display text-xl font-bold text-slate-900">
          Ready to test your resume against a real job description?
        </h3>
        <Link
          to="/analyze"
          className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 text-sm font-semibold text-white shadow-md hover:bg-orange-600 transition"
        >
          <Sparkles className="w-4 h-4" />
          Start Resume Check
        </Link>
      </div>
    </div>
  );
}
