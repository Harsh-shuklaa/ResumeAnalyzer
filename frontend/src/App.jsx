import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import HomePage from "./pages/HomePage";
import AnalyzePage from "./pages/AnalyzePage";
import ReportPage from "./pages/ReportPage";
import HistoryPage from "./pages/HistoryPage";
import HowItWorksPage from "./pages/HowItWorksPage";
import BatchPage from "./pages/BatchPage";
import { analyzeResume, deleteAnalysis, fetchHistory } from "./services/api";

const SAMPLE_DATA = {
  resumeText: `Alex Rivera — Machine Learning Engineer
Summary: 4+ years building NLP pipelines, REST APIs, and production ML systems.
Experience:
- Senior ML Engineer at DataPulse (2023–Present): Built TF-IDF and Transformer-based document classification services using Python, PyTorch, Scikit-learn, and FastAPI. Deployed containerized microservices on AWS with Docker.
- Software Engineer at CloudScale (2021–2023): Designed SQL data pipelines, automated testing with Git, and monitored MLOps model drift.
Skills: Python, PyTorch, NLP, TF-IDF, Transformers, Scikit-learn, FastAPI, Docker, AWS, SQL, Git, MLOps
Education: B.S. in Computer Science`,
  jobDescription: `Seeking a Senior Machine Learning Engineer with strong experience in Python, PyTorch, NLP, and deploying scalable ML pipelines on AWS and Kubernetes. Familiarity with TF-IDF, transformer architectures, Docker, CI/CD, and Kubeflow best practices required. Experience with FastAPI, Scikit-learn, SQL databases, and MLOps monitoring is strongly preferred.`,
};

export default function App() {
  const navigate = useNavigate();
  const [activeReport, setActiveReport] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [scanningPayload, setScanningPayload] = useState(null);
  const [error, setError] = useState("");
  const [backendReady, setBackendReady] = useState(null);
  const [samplePayload, setSamplePayload] = useState(null);

  const loadHistory = async () => {
    try {
      const data = await fetchHistory();
      setHistory(data.items || []);
      setBackendReady(true);
    } catch {
      setBackendReady(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleAnalyze = async (payload) => {
    setLoading(true);
    setScanningPayload(payload);
    setError("");
    try {
      const [result] = await Promise.all([
        analyzeResume(payload),
        new Promise((resolve) => setTimeout(resolve, 2600)),
      ]);
      setActiveReport(result);
      setBackendReady(true);
      await loadHistory();
      if (result?.id) {
        navigate(`/report/${result.id}`);
      }
    } catch (err) {
      setError(err.message || "Analysis failed. Is the FastAPI backend running?");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteHistory = async (id) => {
    try {
      await deleteAnalysis(id);
      if (activeReport?.id === id) setActiveReport(null);
      await loadHistory();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleTrySample = () => {
    setSamplePayload({ ...SAMPLE_DATA, _ts: Date.now() });
    navigate("/analyze");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] text-[#0f172a]">
      <Navbar backendReady={backendReady} historyCount={history.length} />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage onTrySample={handleTrySample} />} />
          <Route
            path="/analyze"
            element={
              <AnalyzePage
                onAnalyze={handleAnalyze}
                loading={loading}
                scanningData={scanningPayload}
                error={error}
                sampleData={samplePayload}
                onFillSample={() => setSamplePayload({ ...SAMPLE_DATA, _ts: Date.now() })}
              />
            }
          />
          <Route
            path="/report/:id"
            element={<ReportPage activeReport={activeReport} />}
          />
          <Route
            path="/history"
            element={<HistoryPage items={history} onDelete={handleDeleteHistory} />}
          />
          <Route
            path="/batch"
            element={<BatchPage onBatchComplete={loadHistory} />}
          />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <span>Smart Resume Intelligence • Custom NLP + TF-IDF + Logistic Regression</span>
          <span>Local FastAPI + SQLite Diagnostic Engine</span>
        </div>
      </footer>
    </div>
  );
}

