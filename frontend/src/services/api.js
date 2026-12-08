import axios from "axios";

const ML_BASE = "http://127.0.0.1:8000/api";
const NODE_BASE = "http://127.0.0.1:5000/api";

export const nodeApi = axios.create({
  baseURL: NODE_BASE,
});

nodeApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("smarthire_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const mlApi = axios.create({
  baseURL: ML_BASE,
});

// ---- Auth APIs (Node.js + MongoDB) ----
export async function registerUser(payload) {
  const { data } = await nodeApi.post("/auth/register", payload);
  return data;
}

export async function loginUser(payload) {
  const { data } = await nodeApi.post("/auth/login", payload);
  return data;
}

export async function forgotPassword(email) {
  const { data } = await nodeApi.post("/auth/forgot-password", { email });
  return data;
}

export async function resetPassword(payload) {
  const { data } = await nodeApi.post("/auth/reset-password", payload);
  return data;
}

export async function fetchCurrentUser() {
  const { data } = await nodeApi.get("/auth/me");
  return data;
}

export async function fetchSystemHealth() {
  const { data } = await nodeApi.get("/health");
  return data;
}

export async function updateUserProfile(payload) {
  const { data } = await nodeApi.put("/auth/me", payload);
  return data;
}

// ---- ML & Resume Analysis APIs (Routed via Node.js + MongoDB when logged in) ----
export async function analyzeResume({ resumeFile, resumeText, jobDescription }) {
  const formData = new FormData();
  formData.append("job_description", jobDescription);
  if (resumeFile) {
    formData.append("resume_file", resumeFile);
  } else if (resumeText) {
    formData.append("resume_text", resumeText);
  }
  const hasToken = !!localStorage.getItem("smarthire_token");
  try {
    if (hasToken) {
      const { data } = await nodeApi.post("/resumes/analyze", formData);
      return data;
    }
    const { data } = await mlApi.post("/analyze", formData);
    return data;
  } catch (err) {
    throw new Error(
      err.response?.data?.message || err.response?.data?.detail || "Failed to analyze resume."
    );
  }
}

export async function fetchHistory() {
  if (localStorage.getItem("smarthire_token")) {
    const { data } = await nodeApi.get("/resumes");
    return data;
  }
  const { data } = await mlApi.get("/history");
  return data;
}

export async function fetchAnalysisById(id) {
  if (localStorage.getItem("smarthire_token")) {
    const { data } = await nodeApi.get(`/resumes/${id}`);
    return data;
  }
  const { data } = await mlApi.get(`/history/${id}`);
  return data;
}

export async function deleteAnalysis(id) {
  if (localStorage.getItem("smarthire_token")) {
    const { data } = await nodeApi.delete(`/resumes/${id}`);
    return data;
  }
  const { data } = await mlApi.delete(`/history/${id}`);
  return data;
}

export async function analyzeBatchResumes({ files, jobDescription }) {
  const formData = new FormData();
  formData.append("job_description", jobDescription);
  for (const file of files) {
    formData.append("resume_files", file);
  }
  if (localStorage.getItem("smarthire_token")) {
    const { data } = await nodeApi.post("/ml/batch", formData);
    return data;
  }
  const { data } = await mlApi.post("/analyze/batch", formData);
  return data;
}

export async function fetchModelLabMetrics() {
  if (localStorage.getItem("smarthire_token")) {
    const { data } = await nodeApi.get("/ml/model-lab");
    return data;
  }
  const { data } = await mlApi.get("/model-lab");
  return data;
}

export async function analyzeMultiJd({ resumeFile, resumeText, jobDescriptions }) {
  const formData = new FormData();
  formData.append("job_descriptions_json", JSON.stringify(jobDescriptions));
  if (resumeFile) {
    formData.append("resume_file", resumeFile);
  } else if (resumeText) {
    formData.append("resume_text", resumeText);
  }
  if (localStorage.getItem("smarthire_token")) {
    const { data } = await nodeApi.post("/ml/multi-jd", formData);
    return data;
  }
  const { data } = await mlApi.post("/analyze/multi-jd", formData);
  return data;
}

export async function fetchApplications() {
  if (localStorage.getItem("smarthire_token")) {
    const { data } = await nodeApi.get("/career/applications");
    return {
      count: data.count,
      items: (data.items || []).map((a) => ({
        id: a._id,
        company_name: a.companyName,
        job_role: a.jobRole,
        applied_date: a.appliedDate,
        resume_version: a.resumeVersion,
        match_score: a.matchScore,
        status: a.status,
        interview_date: a.interviewDate,
      })),
    };
  }
  const { data } = await mlApi.get("/applications");
  return data;
}

export async function createApplication(payload) {
  if (localStorage.getItem("smarthire_token")) {
    const { data } = await nodeApi.post("/career/applications", payload);
    return data;
  }
  const { data } = await mlApi.post("/applications", payload);
  return data;
}

export async function updateApplicationStatus(id, status, interviewDate) {
  if (localStorage.getItem("smarthire_token")) {
    const { data } = await nodeApi.patch(`/career/applications/${id}`, {
      status,
      interviewDate,
    });
    return data;
  }
  const { data } = await mlApi.patch(`/applications/${id}`, {
    status,
    interview_date: interviewDate,
  });
  return data;
}

export async function deleteApplication(id) {
  if (localStorage.getItem("smarthire_token")) {
    const { data } = await nodeApi.delete(`/career/applications/${id}`);
    return data;
  }
  const { data } = await mlApi.delete(`/applications/${id}`);
  return data;
}

// ---- Modules 5, 6 & 7: Gemini AI, Roadmap & Dashboard (Node.js + MongoDB) ----
export async function improveResumeAI({ resumeText, targetRole }) {
  const { data } = await nodeApi.post("/ai/improve-resume", { resumeText, targetRole });
  return data;
}

export async function fetchCareerRoadmap() {
  const { data } = await nodeApi.get("/career/roadmap");
  return data;
}

export async function regenerateCareerRoadmap(targetRole) {
  const { data } = await nodeApi.post("/career/roadmap/regenerate", { targetRole });
  return data;
}

export async function saveRoadmapProgress({ roadmapId, completedTasks }) {
  const { data } = await nodeApi.put("/career/roadmap/progress", {
    roadmapId,
    completedTasks,
  });
  return data;
}

export async function fetchDashboardData() {
  const { data } = await nodeApi.get("/career/dashboard");
  return data;
}

// ---- Career Roadmap Phase 1 ----
export async function fetchCareerProfile() {
  const { data } = await nodeApi.get("/career/profile");
  return data;
}

export async function saveCareerProfile(payload) {
  const { data } = await nodeApi.post("/career/profile", payload);
  return data;
}

export async function fetchRoadmapDashboard() {
  const { data } = await nodeApi.get("/career/roadmap/dashboard");
  return data;
}

export async function generateCareerRoadmap(targetRole) {
  const { data } = await nodeApi.post("/career/roadmap/generate", { targetRole });
  return data;
}

export async function updateRoadmapModuleStatus(moduleId, status) {
  const { data } = await nodeApi.patch(`/career/modules/${moduleId}/status`, { status });
  return data;
}

export async function toggleRoadmapTask(taskId) {
  const { data } = await nodeApi.patch(`/career/tasks/${taskId}/toggle`);
  return data;
}

export async function fetchRoadmapHistory() {
  const { data } = await nodeApi.get("/career/roadmap/history");
  return data;
}

export async function fetchCurriculumTopic(slug) {
  const { data } = await nodeApi.get(`/career/curriculum/topics/${slug}`);
  return data;
}

export async function saveTopicNotes(slug, payload) {
  const { data } = await nodeApi.put(`/career/curriculum/topics/${slug}/notes`, payload);
  return data;
}

export async function submitTopicAssessment(slug, answers) {
  const { data } = await nodeApi.post(`/career/curriculum/topics/${slug}/assess`, { answers });
  return data;
}

export async function previewJdRoadmap(jobDescription) {
  const { data } = await nodeApi.post("/career/roadmap/jd-preview", { jobDescription });
  return data;
}

export async function applyJdRoadmap(approvedModules) {
  const { data } = await nodeApi.post("/career/roadmap/jd-apply", { approvedModules });
  return data;
}

export async function fetchTodayLearning(budgetMinutes) {
  const params = budgetMinutes ? { budgetMinutes } : undefined;
  const { data } = await nodeApi.get("/career/learning/today", { params });
  return data;
}

export async function recoverLearningSchedule(mode, dailyHours) {
  const { data } = await nodeApi.post("/career/learning/recover", { mode, dailyHours });
  return data;
}

export async function completeTopicRevision(slug, performanceOk = true) {
  const { data } = await nodeApi.post(`/career/revision/${slug}/complete`, { performanceOk });
  return data;
}

export async function askCareerMentor({ topicSlug, question, mode }) {
  const { data } = await nodeApi.post("/career/mentor/ask", { topicSlug, question, mode });
  return data;
}

// ---- Phase 7: Admin Curriculum Management ----
export async function fetchAdminCurriculum() {
  const { data } = await nodeApi.get("/admin/curriculum");
  return data;
}

export async function saveAdminTopic(payload) {
  const { data } = await nodeApi.post("/admin/curriculum/topics", payload);
  return data;
}

export async function toggleAdminTopicPublish(slug) {
  const { data } = await nodeApi.patch(`/admin/curriculum/topics/${slug}/publish`);
  return data;
}

export async function saveAdminProblem(payload) {
  const { data } = await nodeApi.post("/admin/curriculum/problems", payload);
  return data;
}

// ---- Master Subject Library ----
export async function fetchSubjectOverview() {
  const { data } = await nodeApi.get("/subjects/admin/overview");
  return data;
}

export async function fetchSubjects(params) {
  const { data } = await nodeApi.get("/subjects", { params });
  return data;
}

export async function createSubject(payload) {
  const { data } = await nodeApi.post("/subjects", payload);
  return data;
}

export async function updateSubject(id, payload) {
  const { data } = await nodeApi.put(`/subjects/${id}`, payload);
  return data;
}

export async function deleteSubject(id) {
  const { data } = await nodeApi.delete(`/subjects/${id}`);
  return data;
}

export async function fetchSubjectCurriculum(subjectId) {
  const { data } = await nodeApi.get(`/subjects/${subjectId}/curriculum`);
  return data;
}

export async function createCurriculumPhase(payload) {
  const { data } = await nodeApi.post("/curriculum/phases", payload);
  return data;
}

export async function createCurriculumModule(payload) {
  const { data } = await nodeApi.post("/curriculum/modules", payload);
  return data;
}

export async function createCurriculumTopic(payload) {
  const { data } = await nodeApi.post("/curriculum/topics", payload);
  return data;
}

export async function updateCurriculumTopic(id, payload) {
  const { data } = await nodeApi.put(`/curriculum/topics/${id}`, payload);
  return data;
}

export async function deleteCurriculumTopic(id) {
  const { data } = await nodeApi.delete(`/curriculum/topics/${id}`);
  return data;
}

export async function createLesson(payload) {
  const { data } = await nodeApi.post("/lessons", payload);
  return data;
}

export async function updateLesson(id, payload) {
  const { data } = await nodeApi.put(`/lessons/${id}`, payload);
  return data;
}

export async function createQuestion(payload) {
  const { data } = await nodeApi.post("/questions", payload);
  return data;
}

export async function createResource(payload) {
  const { data } = await nodeApi.post("/resources", payload);
  return data;
}

export async function updateResource(id, payload) {
  const { data } = await nodeApi.put(`/resources/${id}`, payload);
  return data;
}

export async function submitCurriculumReview(subjectId, notes) {
  const { data } = await nodeApi.post(`/curriculum/${subjectId}/submit-review`, { notes });
  return data;
}

export async function verifyCurriculum(subjectId, notes) {
  const { data } = await nodeApi.post(`/curriculum/${subjectId}/verify`, { notes });
  return data;
}

export async function publishCurriculum(subjectId, releaseNotes) {
  const { data } = await nodeApi.post(`/curriculum/${subjectId}/publish`, { releaseNotes });
  return data;
}

export async function archiveCurriculum(subjectId, notes) {
  const { data } = await nodeApi.post(`/curriculum/${subjectId}/archive`, { notes });
  return data;
}

// ---- Programming Language Learning Module ----
export async function fetchProgrammingLanguages(params = {}) {
  const { data } = await nodeApi.get("/languages", { params });
  return data;
}

export async function fetchProgrammingLanguageDetail(slug) {
  const { data } = await nodeApi.get(`/languages/${slug}`);
  return data;
}

export async function fetchLanguageTopicDetail(slug, topicSlug) {
  const { data } = await nodeApi.get(`/languages/${slug}/topics/${topicSlug}`);
  return data;
}

export async function fetchLanguageEcosystem(slug, params = {}) {
  const { data } = await nodeApi.get(`/languages/${slug}/ecosystem`, { params });
  return data;
}

export async function fetchEcosystemTechDetail(slug, techSlug) {
  const { data } = await nodeApi.get(`/languages/${slug}/ecosystem/${techSlug}`);
  return data;
}

export async function generateAdminAiLessonDraft(payload) {
  const { data } = await nodeApi.post("/subjects/admin/ai-draft-lesson", payload);
  return data;
}

// ---- Step 5: Career DNA & Reality Check ----
export async function fetchCareerDna() {
  const { data } = await nodeApi.get("/dna");
  return data;
}

export async function updateTargetRole(targetRole) {
  const { data } = await nodeApi.put("/dna/target-role", { targetRole });
  return data;
}

// ---- Step 7: AI Interview Simulator ----
export async function fetchInterviewSessions() {
  const { data } = await nodeApi.get("/interviews/sessions");
  return data;
}

export async function startInterviewSession(payload) {
  const { data } = await nodeApi.post("/interviews/start", payload);
  return data;
}

export async function submitInterviewAnswer(sessionId, payload) {
  const { data } = await nodeApi.post(`/interviews/${sessionId}/answer`, payload);
  return data;
}

export async function fetchInterviewSession(sessionId) {
  const { data } = await nodeApi.get(`/interviews/${sessionId}`);
  return data;
}

export async function endInterviewSession(sessionId) {
  const { data } = await nodeApi.post(`/interviews/${sessionId}/end`);
  return data;
}

export async function fetchInterviewReport(sessionId) {
  const { data } = await nodeApi.get(`/interviews/${sessionId}/report`);
  return data;
}

// ---- Step 8: Project Analyzer Platform ----
export async function fetchProjectDashboard() {
  const { data } = await nodeApi.get("/projects");
  return data;
}

export async function analyzeGithubRepo(repoUrl, branch = "") {
  const { data } = await nodeApi.post("/projects/analyze-github", {
    repoUrl,
    branch: branch || undefined,
  });
  return data;
}

export async function analyzeZipArchive(file) {
  const formData = new FormData();
  formData.append("project_zip", file);
  const { data } = await nodeApi.post("/projects/analyze-zip", formData);
  return data;
}

export async function fetchProjectDetail(projectId) {
  const { data } = await nodeApi.get(`/projects/${projectId}`);
  return data;
}

export async function fetchProjectAnalysisById(analysisId) {
  const { data } = await nodeApi.get(`/projects/analyses/${analysisId}`);
  return data;
}

export async function toggleProjectIssue(issueId, status) {
  const { data } = await nodeApi.patch(`/projects/issues/${issueId}`, { status });
  return data;
}

export async function deleteProjectById(projectId) {
  const { data } = await nodeApi.delete(`/projects/${projectId}`);
  return data;
}

// Keep legacy alias if referenced anywhere
export const fetchProjectReports = fetchProjectDashboard;

// ---- Step 9: Job Readiness Simulator (Assessments) ----
export async function fetchAssessmentResults() {
  const { data } = await nodeApi.get("/assessments/results");
  return data;
}

export async function startAssessment(targetRole) {
  const { data } = await nodeApi.post("/assessments/start", { targetRole });
  return data;
}

export async function submitAssessment(assessmentId, answers) {
  const { data } = await nodeApi.post(`/assessments/${assessmentId}/submit`, { answers });
  return data;
}

// ---- Module 4: Job Matching & Skill Gap (Node.js + MongoDB) ----
export async function matchJobWithMongo({ title, company, jobDescription, resumeFile, resumeText }) {
  if (!localStorage.getItem("smarthire_token")) {
    return analyzeResume({ resumeFile, resumeText, jobDescription });
  }
  const formData = new FormData();
  formData.append("title", title || "Target Role");
  formData.append("company", company || "");
  formData.append("jobDescription", jobDescription);
  if (resumeFile) {
    formData.append("resume_file", resumeFile);
  } else if (resumeText) {
    formData.append("resumeText", resumeText);
  }
  const { data } = await nodeApi.post("/jobs/match", formData);
  return data;
}

export async function fetchSkillGap() {
  if (!localStorage.getItem("smarthire_token")) return null;
  const { data } = await nodeApi.get("/jobs/skills-gap");
  return data;
}

// ---- Smart Job Tracker (Phase 1: Core Job Tracker) ----
export async function fetchUserResumes() {
  const { data } = await nodeApi.get("/resumes");
  return data;
}

export async function fetchTrackerDashboard() {
  const { data } = await nodeApi.get("/tracker/dashboard");
  return data;
}

export async function fetchTrackerApplications(params = {}) {
  const { data } = await nodeApi.get("/tracker/applications", { params });
  return data;
}

export async function fetchTrackerApplicationById(id) {
  const { data } = await nodeApi.get(`/tracker/applications/${id}`);
  return data;
}

export async function createTrackerApplication(payload) {
  const { data } = await nodeApi.post("/tracker/applications", payload);
  return data;
}

export async function updateTrackerApplication(id, payload) {
  const { data } = await nodeApi.put(`/tracker/applications/${id}`, payload);
  return data;
}

export async function updateTrackerApplicationStatus(id, status, notes = "") {
  const { data } = await nodeApi.patch(`/tracker/applications/${id}/status`, { status, notes });
  return data;
}

export async function addTrackerApplicationActivity(id, payload) {
  const { data } = await nodeApi.post(`/tracker/applications/${id}/activities`, payload);
  return data;
}

export async function deleteTrackerApplication(id) {
  const { data } = await nodeApi.delete(`/tracker/applications/${id}`);
  return data;
}

export async function fetchTrackerHistory() {
  const { data } = await nodeApi.get("/tracker/history");
  return data;
}
