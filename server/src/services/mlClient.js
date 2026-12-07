import axios from "axios";

const ML_URL = process.env.ML_SERVICE_URL || "http://127.0.0.1:8000";

function wrapMlError(err) {
  const code = err?.code || "";
  if (
    code === "ECONNREFUSED" ||
    code === "ECONNRESET" ||
    code === "ETIMEDOUT" ||
    code === "ENOTFOUND" ||
    !err?.response
  ) {
    const wrapped = new Error(
      "ML service (port 8000) is offline. Please start FastAPI uvicorn and try again."
    );
    wrapped.status = 503;
    return wrapped;
  }
  const detail = err.response?.data?.detail || err.message || "ML service error.";
  const wrapped = new Error(detail);
  wrapped.status = err.response?.status || 502;
  return wrapped;
}

export async function checkMlHealth() {
  try {
    const { data } = await axios.get(`${ML_URL}/api/health`, { timeout: 5000 });
    return {
      mlOnline: data?.status === "ok",
      semanticEngine: data?.semantic_engine || "unknown",
    };
  } catch {
    return {
      mlOnline: false,
      semanticEngine: null,
    };
  }
}

export async function callMlAnalyze({ file, resumeText, jobDescription }) {
  const formData = new FormData();
  formData.append("job_description", jobDescription);

  if (file) {
    const blob = new Blob([file.buffer], { type: file.mimetype || "application/pdf" });
    formData.append("resume_file", blob, file.originalname);
  } else if (resumeText) {
    formData.append("resume_text", resumeText);
  }

  try {
    const { data } = await axios.post(`${ML_URL}/ml/analyze`, formData, { timeout: 30000 });
    return data;
  } catch (err) {
    throw wrapMlError(err);
  }
}

export async function callMlMatch({ resumeText, jobDescription }) {
  const formData = new FormData();
  formData.append("resume_text", resumeText);
  formData.append("job_description", jobDescription);
  try {
    const { data } = await axios.post(`${ML_URL}/ml/match`, formData, { timeout: 20000 });
    return data;
  } catch (err) {
    throw wrapMlError(err);
  }
}

export async function callMlImprove({ resumeText, targetRole }) {
  const formData = new FormData();
  formData.append("resume_text", resumeText);
  formData.append("target_role", targetRole || "Software Developer");
  try {
    const { data } = await axios.post(`${ML_URL}/ml/improve-resume`, formData, { timeout: 20000 });
    return data;
  } catch (err) {
    throw wrapMlError(err);
  }
}

export async function callMlEvaluateAnswer({
  userAnswer,
  idealAnswer,
  expectedConcepts,
  criteriaType = "technical",
}) {
  const formData = new FormData();
  formData.append("user_answer", userAnswer || "");
  formData.append("ideal_answer", idealAnswer || "");
  formData.append("expected_concepts", JSON.stringify(expectedConcepts || []));
  formData.append("criteria_type", criteriaType);
  try {
    const { data } = await axios.post(`${ML_URL}/ml/evaluate-answer`, formData, { timeout: 20000 });
    return data;
  } catch (err) {
    throw wrapMlError(err);
  }
}

export async function callProjectAnalyzeGithub({ repoUrl, branch }) {
  const formData = new FormData();
  formData.append("repo_url", repoUrl);
  if (branch) {
    formData.append("branch", branch);
  }
  try {
    const { data } = await axios.post(`${ML_URL}/ml/project-analyzer/github`, formData, {
      timeout: 60000,
    });
    return data;
  } catch (err) {
    throw wrapMlError(err);
  }
}

export async function callProjectAnalyzeZip({ file }) {
  const formData = new FormData();
  const blob = new Blob([file.buffer], { type: file.mimetype || "application/zip" });
  formData.append("project_zip", blob, file.originalname || "project.zip");
  try {
    const { data } = await axios.post(`${ML_URL}/ml/project-analyzer/zip`, formData, {
      timeout: 60000,
    });
    return data;
  } catch (err) {
    throw wrapMlError(err);
  }
}
