const API_BASE = "http://127.0.0.1:8000/api";

export async function analyzeResume({ resumeFile, resumeText, jobDescription }) {
  const formData = new FormData();
  formData.append("job_description", jobDescription);
  if (resumeFile) {
    formData.append("resume_file", resumeFile);
  } else if (resumeText) {
    formData.append("resume_text", resumeText);
  }

  const res = await fetch(`${API_BASE}/analyze`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to analyze resume.");
  }
  return res.json();
}

export async function fetchHistory() {
  const res = await fetch(`${API_BASE}/history`);
  if (!res.ok) throw new Error("Failed to load history.");
  return res.json();
}

export async function fetchAnalysisById(id) {
  const res = await fetch(`${API_BASE}/history/${id}`);
  if (!res.ok) throw new Error("Failed to load analysis report.");
  return res.json();
}

export async function deleteAnalysis(id) {
  const res = await fetch(`${API_BASE}/history/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete analysis.");
  return res.json();
}

export async function analyzeBatchResumes({ files, jobDescription }) {
  const formData = new FormData();
  formData.append("job_description", jobDescription);
  for (const file of files) {
    formData.append("resume_files", file);
  }

  const res = await fetch(`${API_BASE}/analyze/batch`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Batch analysis failed.");
  }
  return res.json();
}
