import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, FileText, Loader2 } from "lucide-react";
import TrackerNav, {
  APPLICATION_SOURCES,
  EMPLOYMENT_TYPES,
  PIPELINE_STATUSES,
  WORK_MODES,
} from "../../components/tracker/TrackerNav";
import {
  createTrackerApplication,
  fetchTrackerApplicationById,
  fetchUserResumes,
  updateTrackerApplication,
} from "../../services/api";

const INITIAL_FORM = {
  companyName: "",
  jobTitle: "",
  jobDescription: "",
  location: "",
  workMode: "Hybrid",
  employmentType: "Full-time",
  experienceRequired: "",
  salaryRange: "",
  jobUrl: "",
  applicationDate: new Date().toISOString().slice(0, 10),
  deadline: "",
  recruiterName: "",
  recruiterEmail: "",
  source: "LinkedIn",
  resumeId: "",
  resumeVersion: "",
  coverLetter: "",
  notes: "",
  currentStatus: "Applied",
};

export default function AddApplicationPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL_FORM);
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    fetchUserResumes()
      .then((res) => setResumes(res?.items || res || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    let active = true;
    fetchTrackerApplicationById(id)
      .then((res) => {
        if (!active || !res?.application) return;
        const app = res.application;
        setForm({
          companyName: app.companyName || "",
          jobTitle: app.jobTitle || "",
          jobDescription: app.jobDescription || "",
          location: app.location || "",
          workMode: app.workMode || "Hybrid",
          employmentType: app.employmentType || "Full-time",
          experienceRequired: app.experienceRequired || "",
          salaryRange: app.salaryRange || "",
          jobUrl: app.jobUrl || "",
          applicationDate: app.applicationDate
            ? new Date(app.applicationDate).toISOString().slice(0, 10)
            : "",
          deadline: app.deadline ? new Date(app.deadline).toISOString().slice(0, 10) : "",
          recruiterName: app.recruiterDetails?.name || "",
          recruiterEmail: app.recruiterDetails?.email || "",
          source: app.source || "LinkedIn",
          resumeId: app.resumeId?._id || app.resumeId || "",
          resumeVersion: app.resumeVersion || "",
          coverLetter: app.coverLetter || "",
          notes: app.notes || "",
          currentStatus: app.currentStatus || "Applied",
        });
      })
      .catch((err) => {
        if (active) setError(err?.response?.data?.message || "Failed to load application.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const validate = () => {
    const errs = {};
    if (!form.companyName.trim()) errs.companyName = "Company Name is required.";
    if (!form.jobTitle.trim()) errs.jobTitle = "Job Title is required.";
    if (form.jobUrl.trim()) {
      try {
        const u = new URL(form.jobUrl.trim());
        if (!["http:", "https:"].includes(u.protocol)) {
          errs.jobUrl = "URL must start with http:// or https://.";
        }
      } catch {
        errs.jobUrl = "Please enter a valid URL.";
      }
    }
    if (form.recruiterEmail.trim()) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.recruiterEmail.trim())) {
        errs.recruiterEmail = "Please enter a valid email address.";
      }
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!validate()) return;

    setSaving(true);
    try {
      const payload = {
        companyName: form.companyName.trim(),
        jobTitle: form.jobTitle.trim(),
        jobDescription: form.jobDescription.trim(),
        location: form.location.trim(),
        workMode: form.workMode,
        employmentType: form.employmentType,
        experienceRequired: form.experienceRequired.trim(),
        salaryRange: form.salaryRange.trim(),
        jobUrl: form.jobUrl.trim(),
        applicationDate: form.applicationDate || undefined,
        deadline: form.deadline || null,
        source: form.source,
        resumeId: form.resumeId || null,
        resumeVersion: form.resumeVersion.trim(),
        coverLetter: form.coverLetter.trim(),
        recruiterDetails: {
          name: form.recruiterName.trim(),
          email: form.recruiterEmail.trim(),
        },
        currentStatus: form.currentStatus,
        notes: form.notes.trim(),
      };

      if (isEdit) {
        await updateTrackerApplication(id, payload);
        navigate(`/tracker/applications/${id}`);
      } else {
        const created = await createTrackerApplication(payload);
        navigate(`/tracker/applications/${created._id}`);
      }
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Failed to save application.");
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] px-3.5 py-2.5 text-xs text-[#15162B] placeholder-[#85869B] focus:bg-white focus:border-[#5525E8] focus:outline-none transition";
  const labelClass = "block text-xs font-semibold text-[#15162B] mb-1.5";

  return (
    <div className="space-y-6">
      <TrackerNav
        title={isEdit ? "Edit Job Application" : "Add New Job Application"}
        subtitle={
          isEdit
            ? "Update role details, recruiter contacts, or attached resume."
            : "Log a new opportunity with complete role, recruiter, and resume details."
        }
        rightSlot={
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E7E7F5] bg-white px-3.5 py-2 text-xs font-semibold text-[#15162B] hover:bg-[#F7F7FF] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </button>
        }
      />

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-[#E7E7F5] bg-white p-12 flex items-center justify-center gap-2 text-xs text-[#85869B]">
          <Loader2 className="w-4 h-4 animate-spin text-[#5525E8]" />
          Loading application...
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#E7E7F5] bg-white p-6 shadow-xs space-y-6"
        >
          {/* Role & Company */}
          <div>
            <h2 className="text-sm font-bold text-[#15162B] mb-4 pb-2 border-b border-[#EFEFFF]">
              1. Role &amp; Company Details
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className={labelClass}>
                  Company Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Razorpay, Google, Atlassian"
                  value={form.companyName}
                  onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                  className={inputClass}
                />
                {fieldErrors.companyName && (
                  <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.companyName}</p>
                )}
              </div>

              <div>
                <label className={labelClass}>
                  Job Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Full Stack Developer (React/Node)"
                  value={form.jobTitle}
                  onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
                  className={inputClass}
                />
                {fieldErrors.jobTitle && (
                  <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.jobTitle}</p>
                )}
              </div>

              <div>
                <label className={labelClass}>Current Status</label>
                <select
                  value={form.currentStatus}
                  onChange={(e) => setForm({ ...form, currentStatus: e.target.value })}
                  className={inputClass}
                >
                  {PIPELINE_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Job Location</label>
                <input
                  type="text"
                  placeholder="e.g. Bengaluru, India"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Work Mode</label>
                <select
                  value={form.workMode}
                  onChange={(e) => setForm({ ...form, workMode: e.target.value })}
                  className={inputClass}
                >
                  {WORK_MODES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Employment Type</label>
                <select
                  value={form.employmentType}
                  onChange={(e) => setForm({ ...form, employmentType: e.target.value })}
                  className={inputClass}
                >
                  {EMPLOYMENT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Experience Required</label>
                <input
                  type="text"
                  placeholder="e.g. 0-2 years / Fresher"
                  value={form.experienceRequired}
                  onChange={(e) => setForm({ ...form, experienceRequired: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Salary Range</label>
                <input
                  type="text"
                  placeholder="e.g. ₹12–18 LPA or $90k–$110k"
                  value={form.salaryRange}
                  onChange={(e) => setForm({ ...form, salaryRange: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Application Source</label>
                <select
                  value={form.source}
                  onChange={(e) => setForm({ ...form, source: e.target.value })}
                  className={inputClass}
                >
                  {APPLICATION_SOURCES.map((src) => (
                    <option key={src} value={src}>
                      {src}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-1">
                <label className={labelClass}>Job Posting URL</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={form.jobUrl}
                  onChange={(e) => setForm({ ...form, jobUrl: e.target.value })}
                  className={inputClass}
                />
                {fieldErrors.jobUrl && (
                  <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.jobUrl}</p>
                )}
              </div>

              <div>
                <label className={labelClass}>Application Date</label>
                <input
                  type="date"
                  value={form.applicationDate}
                  onChange={(e) => setForm({ ...form, applicationDate: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Application Deadline</label>
                <input
                  type="date"
                  value={form.deadline}
                  onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="mt-4">
              <label className={labelClass}>Job Description</label>
              <textarea
                rows={4}
                placeholder="Paste the job description here (used later for AI Resume Matching)..."
                value={form.jobDescription}
                onChange={(e) => setForm({ ...form, jobDescription: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>

          {/* Recruiter & Documents */}
          <div>
            <h2 className="text-sm font-bold text-[#15162B] mb-4 pb-2 border-b border-[#EFEFFF]">
              2. Recruiter &amp; Application Documents
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className={labelClass}>Recruiter Name</label>
                <input
                  type="text"
                  placeholder="e.g. Priya Sharma"
                  value={form.recruiterName}
                  onChange={(e) => setForm({ ...form, recruiterName: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Recruiter Email</label>
                <input
                  type="email"
                  placeholder="recruiter@company.com"
                  value={form.recruiterEmail}
                  onChange={(e) => setForm({ ...form, recruiterEmail: e.target.value })}
                  className={inputClass}
                />
                {fieldErrors.recruiterEmail && (
                  <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.recruiterEmail}</p>
                )}
              </div>

              <div>
                <label className={labelClass}>Attach SmartHire Resume</label>
                <div className="relative">
                  <select
                    value={form.resumeId}
                    onChange={(e) => {
                      const selectedId = e.target.value;
                      const found = resumes.find((r) => r._id === selectedId);
                      setForm({
                        ...form,
                        resumeId: selectedId,
                        resumeVersion: found
                          ? `${found.filename} (${found.versionLabel || "v1"})`
                          : form.resumeVersion,
                      });
                    }}
                    className={inputClass}
                  >
                    <option value="">-- Select uploaded resume --</option>
                    {resumes.map((r) => (
                      <option key={r._id} value={r._id}>
                        {r.filename} ({r.versionLabel || "v1"})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className={labelClass}>Resume Label / Version</label>
                <div className="relative">
                  <FileText className="w-3.5 h-3.5 text-[#85869B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="e.g. Resume_MERN_v2.pdf"
                    value={form.resumeVersion}
                    onChange={(e) => setForm({ ...form, resumeVersion: e.target.value })}
                    className={`${inputClass} pl-8`}
                  />
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Cover Letter</label>
                <textarea
                  rows={3}
                  placeholder="Paste cover letter text or link..."
                  value={form.coverLetter}
                  onChange={(e) => setForm({ ...form, coverLetter: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Notes</label>
                <textarea
                  rows={3}
                  placeholder="Referral details, compensation notes, key requirements..."
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#EFEFFF]">
            <button
              type="button"
              onClick={() => navigate("/tracker/pipeline")}
              className="rounded-xl border border-[#E7E7F5] bg-white px-4 py-2.5 text-xs font-semibold text-[#15162B] hover:bg-[#F7F7FF] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#5525E8] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#461bc9] disabled:opacity-60 cursor-pointer"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {isEdit ? "Save Changes" : "Save Application"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
