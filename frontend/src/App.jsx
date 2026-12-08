import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import AppShell from "./components/AppShell";
import HomePage from "./pages/HomePage";
import DashboardPage from "./pages/DashboardPage";
import CareerDnaPage from "./pages/CareerDnaPage";
import AnalyzePage from "./pages/AnalyzePage";
import JobMatchingPage from "./pages/JobMatchingPage";
import SkillGapPage from "./pages/SkillGapPage";
import ResumeImprovementPage from "./pages/ResumeImprovementPage";
import RoadmapPage from "./pages/RoadmapPage";
import TopicLearningPage from "./pages/TopicLearningPage";
import AdminCurriculumPage from "./pages/AdminCurriculumPage";
import AdminSubjectLibraryPage from "./pages/AdminSubjectLibraryPage";
import ProgrammingLanguagesPage from "./pages/ProgrammingLanguagesPage";
import LanguageDetailPage from "./pages/LanguageDetailPage";
import EcosystemTechPage from "./pages/EcosystemTechPage";
import DailyPlanPage from "./pages/DailyPlanPage";
import CareerSetupPage from "./pages/CareerSetupPage";
import InterviewPage from "./pages/InterviewPage";
import ProjectAnalyzerDashboard from "./pages/projectAnalyzer/ProjectAnalyzerDashboard";
import AddProjectPage from "./pages/projectAnalyzer/AddProjectPage";
import ProjectReportPage from "./pages/projectAnalyzer/ProjectReportPage";
import AssessmentPage from "./pages/AssessmentPage";
import TrackerOverviewPage from "./pages/tracker/TrackerOverviewPage";
import ApplicationPipelinePage from "./pages/tracker/ApplicationPipelinePage";
import AddApplicationPage from "./pages/tracker/AddApplicationPage";
import ApplicationDetailPage from "./pages/tracker/ApplicationDetailPage";
import ApplicationHistoryPage from "./pages/tracker/ApplicationHistoryPage";
import ReportPage from "./pages/ReportPage";
import HistoryPage from "./pages/HistoryPage";
import BatchPage from "./pages/BatchPage";
import BestJobPage from "./pages/BestJobPage";
import ModelLabPage from "./pages/ModelLabPage";
import HowItWorksPage from "./pages/HowItWorksPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import {
  analyzeResume,
  deleteAnalysis,
  fetchCurrentUser,
  fetchHistory,
  fetchSystemHealth,
} from "./services/api";

const SAMPLE_DATA = {
  resumeText: `Harsh Shukla — MERN Stack Developer
Summary: Full-stack developer building responsive web applications and REST APIs.
Experience:
- Software Intern at TechNova (2025–Present): Built React.js dashboards, Node.js/Express REST APIs, and MongoDB schemas.
Projects:
- SmartHire Resume Screener: Built TF-IDF & Logistic Regression classifier with FastAPI and React.
Skills: React, Node.js, Express, MongoDB, JavaScript, Python, SQL, Git, HTML, CSS
Education: B.Tech in Computer Science`,
  jobDescription: `Seeking a Frontend / MERN Stack Developer with strong experience in React.js, JavaScript, TypeScript, Next.js, Node.js, REST APIs, and Docker.`,
};

export default function App() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [activeReport, setActiveReport] = useState(null);
  const [previousScore, setPreviousScore] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [scanningPayload, setScanningPayload] = useState(null);
  const [error, setError] = useState("");
  const [backendReady, setBackendReady] = useState(null);
  const [semanticEngine, setSemanticEngine] = useState(null);
  const [samplePayload, setSamplePayload] = useState(null);

  const refreshHealth = async () => {
    try {
      const health = await fetchSystemHealth();
      setBackendReady(Boolean(health?.mlOnline));
      setSemanticEngine(health?.semanticEngine || null);
    } catch {
      setBackendReady(false);
      setSemanticEngine(null);
    }
  };

  const loadHistory = async () => {
    try {
      const data = await fetchHistory();
      setHistory(data.items || []);
    } catch {
      // Ignore if unauthenticated before login
    }
  };

  useEffect(() => {
    refreshHealth();
    const token = localStorage.getItem("smarthire_token");
    if (!token) {
      setAuthChecked(true);
      return;
    }
    loadHistory();
    fetchCurrentUser()
      .then((res) => setUser(res.user))
      .catch(() => localStorage.removeItem("smarthire_token"))
      .finally(() => setAuthChecked(true));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("smarthire_token");
    setUser(null);
    navigate("/login");
  };

  const handleAnalyze = async (payload, prevScore = null) => {
    setLoading(true);
    setPreviousScore(prevScore);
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

  const withShell = (node) => {
    if (!authChecked) {
      return (
        <div className="min-h-screen bg-[#F7F7FF] flex items-center justify-center text-xs text-[#85869B]">
          Loading SmartHire AI...
        </div>
      );
    }
    if (!user) {
      return <Navigate to="/login" replace />;
    }
    return (
      <AppShell
        backendReady={backendReady}
        semanticEngine={semanticEngine}
        onRetryHealth={refreshHealth}
        user={user}
        onLogout={handleLogout}
      >
        {node}
      </AppShell>
    );
  };

  return (
    <Routes>
      <Route path="/" element={<HomePage onTrySample={handleTrySample} />} />
      <Route path="/login" element={<LoginPage onAuthSuccess={setUser} />} />
      <Route path="/register" element={<RegisterPage onAuthSuccess={setUser} />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route
        path="/dashboard"
        element={withShell(<DashboardPage activeReport={activeReport} history={history} />)}
      />
      <Route path="/career-dna" element={withShell(<CareerDnaPage />)} />
      <Route
        path="/analyze"
        element={withShell(
          <AnalyzePage
            onAnalyze={handleAnalyze}
            loading={loading}
            scanningData={scanningPayload}
            error={error}
            activeReport={activeReport}
            sampleData={samplePayload}
            onFillSample={() => setSamplePayload({ ...SAMPLE_DATA, _ts: Date.now() })}
          />
        )}
      />
      <Route
        path="/job-matching"
        element={withShell(
          <JobMatchingPage
            activeReport={activeReport}
            onReportCreated={(r) => {
              setActiveReport(r);
              loadHistory();
            }}
          />
        )}
      />
      <Route
        path="/skill-gap"
        element={withShell(<SkillGapPage activeReport={activeReport} />)}
      />
      <Route
        path="/resume-improvement"
        element={withShell(
          <ResumeImprovementPage
            activeReport={activeReport}
            onReAnalyze={handleAnalyze}
            loading={loading}
          />
        )}
      />
      <Route
        path="/roadmap"
        element={withShell(<RoadmapPage activeReport={activeReport} />)}
      />
      <Route path="/roadmap/topic/:slug" element={withShell(<TopicLearningPage />)} />
      <Route path="/roadmap/daily" element={withShell(<DailyPlanPage />)} />
      <Route path="/admin/curriculum" element={withShell(<AdminCurriculumPage />)} />
      <Route path="/admin/subjects" element={withShell(<AdminSubjectLibraryPage />)} />
      <Route path="/languages" element={withShell(<ProgrammingLanguagesPage />)} />
      <Route path="/languages/:slug" element={withShell(<LanguageDetailPage />)} />
      <Route path="/languages/:slug/ecosystem/:techSlug" element={withShell(<EcosystemTechPage />)} />
      <Route path="/career-setup" element={withShell(<CareerSetupPage />)} />
      <Route path="/interview" element={withShell(<InterviewPage />)} />
      <Route path="/projects" element={withShell(<ProjectAnalyzerDashboard />)} />
      <Route path="/projects/new" element={withShell(<AddProjectPage />)} />
      <Route path="/projects/:projectId" element={withShell(<ProjectReportPage />)} />
      <Route path="/assessments" element={withShell(<AssessmentPage />)} />
      <Route path="/tracker" element={withShell(<TrackerOverviewPage />)} />
      <Route path="/tracker/pipeline" element={withShell(<ApplicationPipelinePage />)} />
      <Route path="/tracker/new" element={withShell(<AddApplicationPage />)} />
      <Route path="/tracker/edit/:id" element={withShell(<AddApplicationPage />)} />
      <Route path="/tracker/applications/:id" element={withShell(<ApplicationDetailPage />)} />
      <Route path="/tracker/history" element={withShell(<ApplicationHistoryPage />)} />
      <Route
        path="/report/:id"
        element={withShell(
          <ReportPage
            activeReport={activeReport}
            previousScore={previousScore}
            onReAnalyze={handleAnalyze}
            loading={loading}
          />
        )}
      />
      <Route
        path="/history"
        element={withShell(<HistoryPage items={history} onDelete={handleDeleteHistory} />)}
      />
      <Route
        path="/batch"
        element={withShell(<BatchPage onBatchComplete={loadHistory} />)}
      />
      <Route path="/best-job" element={withShell(<BestJobPage />)} />
      <Route path="/model-lab" element={withShell(<ModelLabPage />)} />
      <Route path="/how-it-works" element={withShell(<HowItWorksPage />)} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
