import { useEffect, useRef, useState } from "react";
import {
  Play,
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Award,
  UserCheck,
  StopCircle,
  FileText,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import {
  endInterviewSession,
  fetchInterviewReport,
  fetchInterviewSession,
  fetchInterviewSessions,
  startInterviewSession,
  submitInterviewAnswer,
} from "../services/api";

const TARGET_ROLES = [
  "MERN Stack Developer",
  "Frontend Developer",
  "Backend Developer",
  "Java Developer",
  "Python Developer",
  "Full Stack Developer",
  "Software Engineer",
];
const EXPERIENCE_LEVELS = ["Fresher", "0-1 Years", "1-3 Years"];
const INTERVIEW_TYPES = [
  "Complete Mock Interview",
  "Technical Interview",
  "Project-Based Interview",
  "DSA Interview",
  "HR Interview",
];
const DIFFICULTIES = ["Easy", "Medium", "Hard"];
const DURATIONS = [15, 30, 45, 60];

function formatTimer(seconds) {
  const s = Math.max(0, seconds);
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function InterviewPage() {
  // Setup state
  const [targetRole, setTargetRole] = useState("MERN Stack Developer");
  const [experienceLevel, setExperienceLevel] = useState("Fresher");
  const [interviewType, setInterviewType] = useState("Complete Mock Interview");
  const [difficulty, setDifficulty] = useState("Medium");
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [resumeId, setResumeId] = useState("");
  const [jobDescription, setJobDescription] = useState("");

  const [resumes, setResumes] = useState([]);
  const [sessions, setSessions] = useState([]);

  // Interview room state
  const [activeSession, setActiveSession] = useState(null);
  const [interviewer, setInterviewer] = useState({ name: "Aarav Mehta", role: "Senior Technical Interviewer" });
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [progress, setProgress] = useState({ stageIndex: 1, totalStages: 5, questionsAnswered: 0 });
  const [transcript, setTranscript] = useState([]);
  const [userAnswer, setUserAnswer] = useState("");
  const [interimText, setInterimText] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(1800);

  // Report state
  const [reportBundle, setReportBundle] = useState(null);
  const [expandedQ, setExpandedQ] = useState(0);

  // Voice & UI state
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const recognitionRef = useRef(null);
  const transcriptEndRef = useRef(null);
  const SpeechRec =
    typeof window !== "undefined" &&
    (window.SpeechRecognition || window.webkitSpeechRecognition);
  const speechSupported = Boolean(SpeechRec);

  const stopSpeaking = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  };

  const speakText = (text) => {
    if (!voiceEnabled || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    stopSpeaking();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore stop errors
      }
      recognitionRef.current = null;
    }
    setIsRecording(false);
    setInterimText("");
  };

  const startRecording = () => {
    if (!SpeechRec) return;
    stopSpeaking();
    setError("");
    const recognition = new SpeechRec();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      let finalChunk = "";
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalChunk += t + " ";
        else interim += t;
      }
      if (finalChunk) {
        setUserAnswer((prev) => (prev ? `${prev.trim()} ${finalChunk.trim()}` : finalChunk.trim()));
      }
      setInterimText(interim);
    };

    recognition.onerror = (event) => {
      if (event.error !== "aborted") {
        setError(`Mic error: ${event.error}. Allow microphone access or type your answer.`);
      }
      setIsRecording(false);
      setInterimText("");
    };

    recognition.onend = () => {
      setIsRecording(false);
      setInterimText("");
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsRecording(true);
  };

  const loadSessions = async () => {
    try {
      const data = await fetchInterviewSessions();
      setSessions(data.sessions || []);
      setResumes(data.resumes || []);
      if (data.resumes?.length && !resumeId) {
        setResumeId(data.resumes[0]._id);
      }
    } catch {
      // ignore initial offline error
    }
  };

  useEffect(() => {
    loadSessions();
    return () => {
      stopSpeaking();
      stopRecording();
    };
  }, []);

  // Countdown timer while interview is active
  useEffect(() => {
    if (!activeSession) return undefined;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [activeSession?._id]);

  // Auto-scroll transcript
  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [transcript.length]);

  const handleStart = async (e) => {
    e.preventDefault();
    stopRecording();
    stopSpeaking();
    setLoading(true);
    setError("");
    setReportBundle(null);
    try {
      const res = await startInterviewSession({
        targetRole,
        experienceLevel,
        interviewType,
        difficulty,
        durationMinutes,
        resumeId: resumeId || null,
        jobDescription,
      });
      if (!res?.session || !res?.currentQuestion) {
        setError("Node server (port 5000) is running older code. Please restart `cd server; npm run dev` and try again.");
        return;
      }
      setActiveSession(res.session);
      setInterviewer(res.interviewer || interviewer);
      setCurrentQuestion(res.currentQuestion);
      setProgress(res.progress || { stageIndex: 1, totalStages: 5, questionsAnswered: 0 });
      setSecondsLeft((res.session?.durationMinutes || durationMinutes || 30) * 60);
      setTranscript([{ role: "interviewer", text: res.currentQuestion.question, stage: res.currentQuestion.stage }]);
      setUserAnswer("");
      if (voiceEnabled) speakText(res.currentQuestion.question);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Failed to start interview.");
    } finally {
      setLoading(false);
    }
  };

  const handleResumeSession = async (sessionId) => {
    setLoading(true);
    setError("");
    setReportBundle(null);
    try {
      const res = await fetchInterviewSession(sessionId);
      setActiveSession(res.session);
      setInterviewer(res.interviewer || interviewer);
      setCurrentQuestion(res.currentQuestion);
      setProgress(res.progress);
      const elapsedSec = Math.floor((Date.now() - new Date(res.session.startTime).getTime()) / 1000);
      setSecondsLeft(Math.max(60, (res.session.durationMinutes || 30) * 60 - elapsedSec));
      setTranscript(res.transcript || []);
      setUserAnswer("");
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Could not resume session.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenReport = async (sessionId) => {
    setLoading(true);
    setError("");
    try {
      const bundle = await fetchInterviewReport(sessionId);
      setReportBundle(bundle);
      setExpandedQ(0);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Could not load interview report.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAnswer = async (e) => {
    e.preventDefault();
    stopRecording();
    stopSpeaking();
    const answerText = `${userAnswer} ${interimText}`.trim();
    if (!currentQuestion || !answerText || !activeSession) return;

    setLoading(true);
    setError("");
    setTranscript((prev) => [...prev, { role: "candidate", text: answerText }]);
    setUserAnswer("");
    setInterimText("");

    try {
      const res = await submitInterviewAnswer(activeSession._id, {
        questionId: currentQuestion._id,
        userAnswer: answerText,
        audioTranscript: isRecording ? answerText : "",
      });

      if (res.status === "completed") {
        setTranscript((prev) => [
          ...prev,
          { role: "interviewer", text: res.transitionNote || "Thank you. That concludes our interview.", stage: "Conclusion" },
        ]);
        if (voiceEnabled && res.transitionNote) speakText(res.transitionNote);
        const bundle = await fetchInterviewReport(activeSession._id);
        setActiveSession(null);
        setCurrentQuestion(null);
        setReportBundle(bundle);
        await loadSessions();
      } else {
        const promptText = res.transitionNote
          ? `${res.transitionNote} ${res.nextQuestion.question}`
          : res.nextQuestion.question;
        setTranscript((prev) => [
          ...prev,
          { role: "interviewer", text: promptText, stage: res.nextQuestion.stage },
        ]);
        setCurrentQuestion(res.nextQuestion);
        setProgress(res.progress);
        setActiveSession((prev) => (prev ? { ...prev, currentStage: res.currentStage } : prev));
        if (voiceEnabled) speakText(promptText);
      }
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Failed to submit answer.");
    } finally {
      setLoading(false);
    }
  };

  const handleEndInterview = async () => {
    if (!activeSession) return;
    stopRecording();
    stopSpeaking();
    setLoading(true);
    setError("");
    try {
      await endInterviewSession(activeSession._id);
      const bundle = await fetchInterviewReport(activeSession._id);
      setActiveSession(null);
      setCurrentQuestion(null);
      setReportBundle(bundle);
      await loadSessions();
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Failed to end interview.");
    } finally {
      setLoading(false);
    }
  };

  // ==================== VIEW 1: POST-INTERVIEW REPORT ====================
  if (reportBundle) {
    const { session, report, answers = [] } = reportBundle;
    const cat = report?.categoryScores || {};
    const chartData = [
      { name: "Technical", score: cat.technical || 0 },
      { name: "Problem Solving", score: cat.problemSolving || 0 },
      { name: "Communication", score: cat.communication || 0 },
      { name: "Projects", score: cat.projectUnderstanding || 0 },
      { name: "HR", score: cat.hr || 0 },
    ];

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#15162B]">Post-Interview Performance Report</h1>
            <p className="text-xs sm:text-sm text-[#85869B] mt-0.5">
              {session?.targetRole} • {session?.interviewType} • {session?.experienceLevel}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setReportBundle(null)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#5525E8] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#461bc9] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            New Interview Setup
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-[#E7E7F5] bg-white p-5">
            <p className="text-xs text-[#85869B]">Overall Score</p>
            <p className="font-mono-num text-3xl font-extrabold text-[#5525E8] mt-1">
              {report?.overallScore || 0}%
            </p>
            <p className="text-[11px] text-[#85869B] mt-1">
              {report?.questionsAnswered || 0} questions answered
            </p>
          </div>
          <div className="rounded-2xl border border-[#E7E7F5] bg-white p-5">
            <p className="text-xs text-[#85869B]">Strong Answers</p>
            <p className="font-mono-num text-3xl font-extrabold text-emerald-600 mt-1">
              {report?.strongAnswers || 0}
            </p>
            <p className="text-[11px] text-[#85869B] mt-1">Rubric score ≥ 70%</p>
          </div>
          <div className="rounded-2xl border border-[#E7E7F5] bg-white p-5">
            <p className="text-xs text-[#85869B]">Partial / Weak</p>
            <p className="font-mono-num text-3xl font-extrabold text-amber-600 mt-1">
              {report?.weakAnswers || 0}
            </p>
            <p className="text-[11px] text-[#85869B] mt-1">Rubric score 40–69%</p>
          </div>
          <div className="rounded-2xl border border-[#E7E7F5] bg-white p-5">
            <p className="text-xs text-[#85869B]">Incorrect / Skipped</p>
            <p className="font-mono-num text-3xl font-extrabold text-rose-600 mt-1">
              {report?.incorrectAnswers || 0}
            </p>
            <p className="text-[11px] text-[#85869B] mt-1">Rubric score &lt; 40%</p>
          </div>
        </div>

        {/* Chart + Improvement Plan */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 rounded-2xl border border-[#E7E7F5] bg-white p-6 space-y-3">
            <h2 className="text-sm font-bold text-[#15162B]">Competency Breakdown</h2>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#475569" }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "#85869B" }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(val) => [`${val}%`, "Score"]} />
                  <Bar dataKey="score" fill="#5525E8" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-[#E7E7F5] bg-white p-6 space-y-4">
            <h2 className="text-sm font-bold text-[#15162B]">Personalized Improvement Plan</h2>
            <ul className="space-y-2 text-xs text-[#475569]">
              {(report?.improvementPlan || []).map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <Award className="w-4 h-4 text-[#5525E8] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {report?.missingConcepts?.length > 0 && (
              <div>
                <p className="text-xs font-bold text-[#15162B] mb-1.5">Missing Concepts to Revise</p>
                <div className="flex flex-wrap gap-1.5">
                  {report.missingConcepts.map((c) => (
                    <span
                      key={c}
                      className="rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-[11px] font-medium text-rose-700"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Question-by-Question Review */}
        <div className="rounded-2xl border border-[#E7E7F5] bg-white p-6 space-y-3">
          <h2 className="text-sm font-bold text-[#15162B]">Question-by-Question Review</h2>
          <div className="space-y-3">
            {answers.map((ans, idx) => {
              const isOpen = expandedQ === idx;
              return (
                <div key={ans._id || idx} className="rounded-xl border border-[#E7E7F5] bg-[#F7F7FF]/60 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setExpandedQ(isOpen ? -1 : idx)}
                    className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer"
                  >
                    <div className="min-w-0">
                      <span className="text-[11px] font-bold text-[#5525E8] uppercase">
                        Q{idx + 1} • {ans.stage}
                      </span>
                      <p className="text-xs sm:text-sm font-semibold text-[#15162B] truncate">
                        {ans.question}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          ans.score >= 70
                            ? "bg-emerald-50 text-emerald-700"
                            : ans.score >= 40
                            ? "bg-amber-50 text-amber-800"
                            : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        {ans.score >= 70 ? <CheckCircle2 className="w-3 h-3" /> : ans.score >= 40 ? <AlertTriangle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                        {ans.score}%
                      </span>
                      {isOpen ? <ChevronUp className="w-4 h-4 text-[#85869B]" /> : <ChevronDown className="w-4 h-4 text-[#85869B]" />}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-4 pb-4 pt-1 border-t border-[#E7E7F5] bg-white space-y-3 text-xs">
                      <div>
                        <p className="font-bold text-[#15162B]">Your Answer:</p>
                        <p className="text-[#475569] mt-0.5">{ans.userAnswer}</p>
                      </div>
                      <div>
                        <p className="font-bold text-[#15162B]">Evaluation:</p>
                        <p className="text-[#475569] mt-0.5">
                          {ans.feedback} (Correctness: {ans.evaluation?.correctness ?? ans.score}%, Depth: {ans.evaluation?.depth ?? ans.score}%, Clarity: {ans.evaluation?.clarity ?? ans.score}%)
                        </p>
                      </div>
                      {ans.missingConcepts?.length > 0 && (
                        <div>
                          <p className="font-bold text-rose-700">What Was Missing:</p>
                          <p className="text-rose-700 mt-0.5">{ans.missingConcepts.join(", ")}</p>
                        </div>
                      )}
                      {ans.idealExplanation && (
                        <div className="rounded-xl border border-[#DFDAFF] bg-[#F3F1FF] p-3">
                          <p className="font-bold text-[#5525E8]">Example of a Stronger Answer:</p>
                          <p className="text-[#475569] mt-0.5 leading-relaxed">{ans.idealExplanation}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // ==================== VIEW 2: DEDICATED INTERVIEW ROOM ====================
  if (activeSession && currentQuestion) {
    const pct = Math.min(100, Math.round((progress.stageIndex / Math.max(1, progress.totalStages)) * 100));

    return (
      <div className="space-y-5">
        {/* Top Interview Room Header */}
        <div className="rounded-2xl border border-[#E7E7F5] bg-white p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#5525E8] to-[#7562F5] text-white flex items-center justify-center shadow-sm">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#15162B]">{interviewer.name}</h2>
              <p className="text-[11px] text-[#85869B]">
                {interviewer.role} • {activeSession.targetRole}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full bg-[#EFEFFF] px-3 py-1 text-xs font-semibold text-[#5525E8]">
              Stage: {activeSession.currentStage}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] px-3 py-1.5 font-mono-num text-xs font-bold text-[#15162B]">
              <Clock className="w-3.5 h-3.5 text-[#5525E8]" />
              {formatTimer(secondsLeft)}
            </span>
            <button
              type="button"
              onClick={() => {
                if (voiceEnabled) stopSpeaking();
                setVoiceEnabled((v) => !v);
              }}
              className="p-2 rounded-xl border border-[#E7E7F5] bg-white text-[#5525E8] hover:bg-[#F7F7FF] cursor-pointer"
              title={voiceEnabled ? "Mute AI Voice" : "Unmute AI Voice"}
            >
              {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={handleEndInterview}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
            >
              <StopCircle className="w-3.5 h-3.5" />
              End Interview
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1">
          <div className="flex justify-between text-[11px] text-[#85869B]">
            <span>
              Stage {progress.stageIndex} of {progress.totalStages} • {progress.questionsAnswered} answer(s) recorded
            </span>
            <span className="font-semibold text-[#5525E8]">{pct}%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[#EFEFFF] overflow-hidden">
            <div className="h-full rounded-full bg-[#5525E8] transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
            {error}
          </div>
        )}

        {/* Live Interview Transcript (No scores/correct answers leaked) */}
        <div className="rounded-2xl border border-[#E7E7F5] bg-white p-5 space-y-3 max-h-80 overflow-y-auto shadow-xs">
          {transcript.map((item, idx) => (
            <div
              key={idx}
              className={`flex ${item.role === "candidate" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed ${
                  item.role === "candidate"
                    ? "bg-[#5525E8] text-white"
                    : "bg-[#F7F7FF] border border-[#E7E7F5] text-[#15162B]"
                }`}
              >
                {item.role === "interviewer" && (
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#5525E8] mb-1">
                    {interviewer.name} • {item.stage}
                  </p>
                )}
                <p>{item.text}</p>
              </div>
            </div>
          ))}
          <div ref={transcriptEndRef} />
        </div>

        {/* Answer Input Box + Mic */}
        <form
          onSubmit={handleSubmitAnswer}
          className="rounded-2xl border border-[#E7E7F5] bg-white p-5 space-y-3 shadow-xs"
        >
          <textarea
            rows={4}
            value={interimText ? `${userAnswer} ${interimText}`.trim() : userAnswer}
            onChange={(e) => {
              setInterimText("");
              setUserAnswer(e.target.value);
            }}
            placeholder="Type your response or use the microphone to speak..."
            className="w-full rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] p-3.5 text-xs sm:text-sm text-[#15162B] focus:bg-white focus:border-[#5525E8] focus:outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!speechSupported || loading}
                onClick={isRecording ? stopRecording : startRecording}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-white transition cursor-pointer disabled:opacity-40 ${
                  isRecording
                    ? "bg-rose-600 hover:bg-rose-700 animate-pulse"
                    : "bg-[#11152F] hover:bg-[#1e244d]"
                }`}
              >
                {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                {isRecording ? "Stop Mic" : "Voice Answer"}
              </button>
              {!speechSupported && (
                <span className="text-[11px] text-[#85869B]">
                  Voice input works in Chrome/Edge; type above anytime.
                </span>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || `${userAnswer} ${interimText}`.trim().length < 2}
              className="inline-flex items-center gap-2 rounded-xl bg-[#5525E8] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#461bc9] disabled:opacity-40 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              {loading ? "Interviewer thinking..." : "Submit Answer"}
            </button>
          </div>
        </form>
      </div>
    );
  }

  // ==================== VIEW 3: INTERVIEW CONFIGURATION ====================
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#15162B]">AI Technical Interview Simulator</h1>
        <p className="text-xs sm:text-sm text-[#85869B] mt-0.5">
          Realistic multi-stage interview with resume-aware follow-ups, adaptive difficulty, and
          post-interview rubric reporting.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {error}
        </div>
      )}

      <form
        onSubmit={handleStart}
        className="rounded-2xl border border-[#E7E7F5] bg-white p-6 space-y-5 shadow-[0_4px_20px_rgba(17,21,47,0.03)]"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#15162B] mb-1">Target Role</label>
            <select
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="w-full rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] px-3 py-2 text-xs text-[#15162B]"
            >
              {TARGET_ROLES.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#15162B] mb-1">Experience Level</label>
            <select
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              className="w-full rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] px-3 py-2 text-xs text-[#15162B]"
            >
              {EXPERIENCE_LEVELS.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#15162B] mb-1">Interview Type</label>
            <select
              value={interviewType}
              onChange={(e) => setInterviewType(e.target.value)}
              className="w-full rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] px-3 py-2 text-xs text-[#15162B]"
            >
              {INTERVIEW_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#15162B] mb-1">Difficulty</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] px-3 py-2 text-xs text-[#15162B]"
            >
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#15162B] mb-1">Duration</label>
            <select
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              className="w-full rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] px-3 py-2 text-xs text-[#15162B]"
            >
              {DURATIONS.map((m) => (
                <option key={m} value={m}>{m} Minutes</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#15162B] mb-1">
              Uploaded Resume
            </label>
            <select
              value={resumeId}
              onChange={(e) => setResumeId(e.target.value)}
              className="w-full rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] px-3 py-2 text-xs text-[#15162B]"
            >
              {resumes.length === 0 ? (
                <option value="">No uploaded resume (general mode)</option>
              ) : (
                resumes.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.filename} ({r.versionLabel || "v1"})
                  </option>
                ))
              )}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#15162B] mb-1">
            Job Description (Optional)
          </label>
          <textarea
            rows={3}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste target job description so the interviewer tailors questions to role requirements..."
            className="w-full rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] p-3 text-xs text-[#15162B] focus:bg-white focus:border-[#5525E8] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl bg-[#5525E8] px-6 py-3 text-xs sm:text-sm font-semibold text-white hover:bg-[#461bc9] cursor-pointer disabled:opacity-50"
        >
          <Play className="w-4 h-4" />
          {loading ? "Preparing Interview Room..." : "Start Interview"}
        </button>
      </form>

      {/* Past & Interrupted Sessions */}
      {sessions.length > 0 && (
        <div className="rounded-2xl border border-[#E7E7F5] bg-white p-6 space-y-3">
          <h2 className="text-sm font-bold text-[#15162B]">Your Interview History</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {sessions.slice(0, 6).map((s) => (
              <div
                key={s._id}
                className="rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-[#15162B]">
                      {s.targetRole || s.category}
                    </p>
                    <span className="font-mono-num text-xs font-extrabold text-[#5525E8]">
                      {s.status === "completed" ? `${s.overallScore ?? s.averageScore}%` : "In Progress"}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#85869B] mt-0.5">
                    {s.interviewType || s.category} • {s.difficulty}
                  </p>
                </div>
                {s.status === "completed" ? (
                  <button
                    type="button"
                    onClick={() => handleOpenReport(s._id)}
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#5525E8] hover:underline cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" /> View Performance Report
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleResumeSession(s._id)}
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 hover:underline cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" /> Resume Interview
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
