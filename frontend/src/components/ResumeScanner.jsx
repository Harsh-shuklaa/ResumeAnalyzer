import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, FileSearch, Cpu, BarChart3, Sparkles } from "lucide-react";

const STEPS = [
  {
    title: "Extracting PDF & Detecting Sections",
    detail: "Parsing document structure (Summary, Experience, Skills, Education)",
    icon: FileSearch,
  },
  {
    title: "Computing TF-IDF Cosine Similarity",
    detail: "Vectorizing resume content against target job description",
    icon: BarChart3,
  },
  {
    title: "Running Logistic Regression Classifier",
    detail: "Predicting best-fit job categories and confidence scores",
    icon: Cpu,
  },
  {
    title: "Generating Skill Gaps & Actionable Fixes",
    detail: "Identifying missing keywords and tailoring recommendations",
    icon: Sparkles,
  },
];

export default function ResumeScanner({ resumeFile, resumeText }) {
  const [activeStep, setActiveStep] = useState(0);
  const [progress, setProgress] = useState(12);
  const [pdfUrl, setPdfUrl] = useState("");

  useEffect(() => {
    if (!resumeFile) {
      setPdfUrl("");
      return;
    }
    const url = URL.createObjectURL(resumeFile);
    setPdfUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [resumeFile]);

  useEffect(() => {
    const stepTimer = setInterval(() => {
      setActiveStep((prev) => (prev < STEPS.length - 1 ? prev + 1 : prev));
    }, 650);

    const progTimer = setInterval(() => {
      setProgress((prev) => (prev < 92 ? prev + 4 : prev));
    }, 180);

    return () => {
      clearInterval(stepTimer);
      clearInterval(progTimer);
    };
  }, []);

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-[0_20px_50px_rgba(15,23,42,0.08)]">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        {/* Left: Animated Document Laser Scanner */}
        <div className="md:col-span-5 flex flex-col items-center">
          <div className="relative w-64 h-80 rounded-2xl border border-slate-200 bg-white shadow-inner overflow-hidden">
            {pdfUrl ? (
              <iframe
                src={`${pdfUrl}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`}
                title="Scanning Resume PDF"
                className="w-full h-full border-0 pointer-events-none bg-white"
              />
            ) : resumeText ? (
              <div className="p-4 h-full overflow-hidden bg-slate-50/70">
                <pre className="whitespace-pre-wrap font-sans text-[8px] leading-relaxed text-slate-700">
                  {resumeText}
                </pre>
              </div>
            ) : (
              <div className="p-5 h-full bg-slate-50">
                {/* Simulated Resume Header */}
                <div className="flex items-center gap-3 pb-3 border-b border-slate-200/80">
                  <div className="w-9 h-9 rounded-full bg-blue-100 border border-blue-200 shrink-0" />
                  <div className="space-y-1.5 flex-1">
                    <div className="h-2.5 w-24 rounded bg-slate-300" />
                    <div className="h-2 w-16 rounded bg-slate-200" />
                  </div>
                </div>

                {/* Simulated Resume Lines */}
                <div className="mt-4 space-y-2.5">
                  <div className="h-2 w-14 rounded bg-blue-200" />
                  <div className="h-2 w-full rounded bg-slate-200" />
                  <div className="h-2 w-5/6 rounded bg-slate-200" />
                  <div className="h-2 w-4/6 rounded bg-slate-200" />

                  <div className="pt-2 h-2 w-16 rounded bg-emerald-200" />
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    <span className="h-4 w-10 rounded-full bg-blue-100 border border-blue-200" />
                    <span className="h-4 w-12 rounded-full bg-emerald-100 border border-emerald-200" />
                    <span className="h-4 w-9 rounded-full bg-slate-200" />
                    <span className="h-4 w-14 rounded-full bg-blue-100 border border-blue-200" />
                  </div>

                  <div className="pt-2 h-2 w-20 rounded bg-slate-300" />
                  <div className="h-2 w-full rounded bg-slate-200" />
                  <div className="h-2 w-3/4 rounded bg-slate-200" />
                </div>
              </div>
            )}

            {/* Glowing Laser Scan Line */}
            <div className="animate-scan absolute left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-emerald-400 to-blue-500 shadow-[0_0_16px_4px_rgba(37,99,235,0.45)] pointer-events-none" />
          </div>

          <div className="mt-4 w-52 space-y-1.5">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-blue-600">Scanning Resume...</span>
              <span className="font-mono-num text-slate-700">{progress}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden border border-slate-200">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-600 via-teal-500 to-emerald-500 transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Right: 4-Step ML Pipeline Checklist */}
        <div className="md:col-span-7 space-y-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-[11px] font-bold text-blue-700">
              <Loader2 className="w-3 h-3 animate-spin" />
              ML Engine Processing
            </span>
            <h2 className="font-display text-xl font-bold text-slate-900 mt-2">
              Analyzing Your Resume Against Target JD
            </h2>
          </div>

          <div className="space-y-3">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isDone = idx < activeStep;
              const isActive = idx === activeStep;

              return (
                <div
                  key={step.title}
                  className={`flex items-start gap-3 rounded-2xl border p-3.5 transition ${
                    isActive
                      ? "border-blue-300 bg-blue-50/60 shadow-sm"
                      : isDone
                      ? "border-emerald-200 bg-emerald-50/40"
                      : "border-slate-200/70 bg-slate-50/50 opacity-60"
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {isDone ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    ) : isActive ? (
                      <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
                    ) : (
                      <Icon className="w-5 h-5 text-slate-400" />
                    )}
                  </div>
                  <div>
                    <p
                      className={`text-xs sm:text-sm font-bold ${
                        isDone
                          ? "text-emerald-800"
                          : isActive
                          ? "text-blue-900"
                          : "text-slate-600"
                      }`}
                    >
                      {step.title}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{step.detail}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
