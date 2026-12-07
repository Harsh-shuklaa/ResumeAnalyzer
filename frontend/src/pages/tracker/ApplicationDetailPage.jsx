import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  Calendar,
  Clock,
  Edit3,
  ExternalLink,
  FileText,
  Loader2,
  Mail,
  MapPin,
  Plus,
  Trash2,
  User,
} from "lucide-react";
import TrackerNav, {
  PIPELINE_STATUSES,
  StatusBadge,
} from "../../components/tracker/TrackerNav";
import {
  addTrackerApplicationActivity,
  deleteTrackerApplication,
  fetchTrackerApplicationById,
  updateTrackerApplicationStatus,
} from "../../services/api";

const ACTIVITY_TYPE_OPTIONS = [
  "Follow-up Sent",
  "Assessment Received",
  "Interview Scheduled",
  "Interview Completed",
  "Offer Received",
  "Rejection Received",
  "Note Added",
  "Custom",
];

export default function ApplicationDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [application, setApplication] = useState(null);
  const [statusHistory, setStatusHistory] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activityType, setActivityType] = useState("Follow-up Sent");
  const [activityDesc, setActivityDesc] = useState("");
  const [addingActivity, setAddingActivity] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchTrackerApplicationById(id);
      setApplication(data.application);
      setStatusHistory(data.statusHistory || []);
      setActivities(data.activities || []);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load application details.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatusChange = async (newStatus) => {
    try {
      await updateTrackerApplicationStatus(id, newStatus);
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to update status.");
    }
  };

  const handleAddActivity = async (e) => {
    e.preventDefault();
    if (!activityDesc.trim()) return;
    setAddingActivity(true);
    try {
      await addTrackerApplicationActivity(id, {
        activityType,
        description: activityDesc.trim(),
      });
      setActivityDesc("");
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to add activity.");
    } finally {
      setAddingActivity(false);
    }
  };

  const handleDelete = async () => {
    if (!application) return;
    if (
      !window.confirm(
        `Delete "${application.jobTitle}" at ${application.companyName}? This cannot be undone.`
      )
    ) {
      return;
    }
    try {
      await deleteTrackerApplication(id);
      navigate("/tracker/pipeline");
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to delete application.");
    }
  };

  return (
    <div className="space-y-6">
      <TrackerNav
        title={application ? application.jobTitle : "Application Details"}
        subtitle={
          application
            ? `${application.companyName} • ${application.workMode} • ${application.employmentType}`
            : "View application timeline, documents, and recruiter details."
        }
        rightSlot={
          <div className="flex items-center gap-2">
            <Link
              to="/tracker/pipeline"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E7E7F5] bg-white px-3.5 py-2 text-xs font-semibold text-[#15162B] hover:bg-[#F7F7FF]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Pipeline
            </Link>
            {application && (
              <>
                <Link
                  to={`/tracker/edit/${application._id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E7E7F5] bg-white px-3.5 py-2 text-xs font-semibold text-[#15162B] hover:bg-[#F7F7FF]"
                >
                  <Edit3 className="w-3.5 h-3.5 text-[#5525E8]" />
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </>
            )}
          </div>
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
          Loading application details...
        </div>
      ) : !application ? (
        <div className="rounded-2xl border border-[#E7E7F5] bg-white p-10 text-center text-xs text-[#85869B]">
          Application not found.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 Columns: Role Info, JD, Cover Letter, Notes */}
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-2xl border border-[#E7E7F5] bg-white p-6 shadow-xs space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h2 className="text-lg font-bold text-[#15162B]">{application.jobTitle}</h2>
                    <StatusBadge status={application.currentStatus} />
                  </div>
                  <p className="text-sm font-medium text-[#5525E8] flex items-center gap-1.5 mt-1">
                    <Building2 className="w-4 h-4" />
                    {application.companyName}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <label className="text-[11px] font-semibold text-[#85869B]">Stage:</label>
                  <select
                    value={application.currentStatus}
                    onChange={(e) => handleStatusChange(e.target.value)}
                    className="rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] px-3 py-2 text-xs font-semibold text-[#15162B] focus:border-[#5525E8] focus:outline-none"
                  >
                    {PIPELINE_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-[#EFEFFF] text-xs">
                <div>
                  <p className="text-[11px] text-[#85869B]">Location</p>
                  <p className="font-semibold text-[#15162B] flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-[#85869B]" />
                    {application.location || "Not specified"}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#85869B]">Applied Date</p>
                  <p className="font-semibold text-[#15162B] flex items-center gap-1 mt-0.5">
                    <Calendar className="w-3.5 h-3.5 text-[#85869B]" />
                    {new Date(application.applicationDate || application.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#85869B]">Deadline</p>
                  <p className="font-semibold text-[#15162B] flex items-center gap-1 mt-0.5">
                    <Clock className="w-3.5 h-3.5 text-[#85869B]" />
                    {application.deadline
                      ? new Date(application.deadline).toLocaleDateString()
                      : "None"}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#85869B]">Experience</p>
                  <p className="font-semibold text-[#15162B] mt-0.5">
                    {application.experienceRequired || "Not specified"}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#85869B]">Salary Range</p>
                  <p className="font-semibold text-[#15162B] mt-0.5">
                    {application.salaryRange || "Not disclosed"}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#85869B]">Source</p>
                  <p className="font-semibold text-[#15162B] mt-0.5">{application.source}</p>
                </div>
              </div>

              {application.jobUrl && (
                <div className="pt-2">
                  <a
                    href={application.jobUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5525E8] hover:underline"
                  >
                    View Original Job Posting
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>

            {/* Job Description */}
            <div className="rounded-2xl border border-[#E7E7F5] bg-white p-6 shadow-xs space-y-2">
              <h3 className="text-sm font-bold text-[#15162B]">Job Description</h3>
              <p className="text-xs text-[#15162B]/80 whitespace-pre-wrap leading-relaxed">
                {application.jobDescription || "No job description saved for this application."}
              </p>
            </div>

            {/* Recruiter, Resume, Cover Letter & Notes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="rounded-2xl border border-[#E7E7F5] bg-white p-5 shadow-xs space-y-3">
                <h3 className="text-sm font-bold text-[#15162B]">Recruiter &amp; Resume</h3>
                <div className="space-y-2 text-xs">
                  <p className="flex items-center gap-2 text-[#15162B]">
                    <User className="w-3.5 h-3.5 text-[#85869B]" />
                    <span>{application.recruiterDetails?.name || "No recruiter name"}</span>
                  </p>
                  <p className="flex items-center gap-2 text-[#15162B]">
                    <Mail className="w-3.5 h-3.5 text-[#85869B]" />
                    <span>{application.recruiterDetails?.email || "No recruiter email"}</span>
                  </p>
                  <p className="flex items-center gap-2 text-[#15162B]">
                    <FileText className="w-3.5 h-3.5 text-[#5525E8]" />
                    <span>
                      {application.resumeId?.filename
                        ? `${application.resumeId.filename} (${application.resumeId.versionLabel || "v1"})`
                        : application.resumeVersion || "No resume attached"}
                    </span>
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E7E7F5] bg-white p-5 shadow-xs space-y-2">
                <h3 className="text-sm font-bold text-[#15162B]">Notes</h3>
                <p className="text-xs text-[#15162B]/80 whitespace-pre-wrap">
                  {application.notes || "No notes added yet."}
                </p>
              </div>
            </div>

            {application.coverLetter && (
              <div className="rounded-2xl border border-[#E7E7F5] bg-white p-6 shadow-xs space-y-2">
                <h3 className="text-sm font-bold text-[#15162B]">Cover Letter</h3>
                <p className="text-xs text-[#15162B]/80 whitespace-pre-wrap leading-relaxed">
                  {application.coverLetter}
                </p>
              </div>
            )}
          </div>

          {/* Right Column: Activity Timeline + Status History */}
          <div className="space-y-6">
            {/* Add Custom Activity */}
            <div className="rounded-2xl border border-[#E7E7F5] bg-white p-5 shadow-xs space-y-3">
              <h3 className="text-sm font-bold text-[#15162B]">Log Activity</h3>
              <form onSubmit={handleAddActivity} className="space-y-2.5">
                <select
                  value={activityType}
                  onChange={(e) => setActivityType(e.target.value)}
                  className="w-full rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] px-3 py-2 text-xs text-[#15162B] focus:bg-white focus:border-[#5525E8] focus:outline-none"
                >
                  {ACTIVITY_TYPE_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <textarea
                  rows={2}
                  required
                  placeholder="Describe what happened (e.g., Sent follow-up email to HR)..."
                  value={activityDesc}
                  onChange={(e) => setActivityDesc(e.target.value)}
                  className="w-full rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] px-3 py-2 text-xs text-[#15162B] focus:bg-white focus:border-[#5525E8] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={addingActivity}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#5525E8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#461bc9] disabled:opacity-60 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {addingActivity ? "Adding..." : "Add Activity"}
                </button>
              </form>
            </div>

            {/* Activity Timeline */}
            <div className="rounded-2xl border border-[#E7E7F5] bg-white p-5 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-[#15162B]">Activity Timeline</h3>
              {activities.length === 0 ? (
                <p className="text-xs text-[#85869B]">No activities recorded yet.</p>
              ) : (
                <div className="space-y-4 border-l-2 border-[#EFEFFF] pl-4 ml-1">
                  {activities.map((act) => (
                    <div key={act._id} className="relative">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#5525E8] absolute -left-[21px] top-1 ring-4 ring-white" />
                      <p className="text-xs font-bold text-[#15162B]">{act.activityType}</p>
                      <p className="text-xs text-[#85869B] mt-0.5">{act.description}</p>
                      <p className="text-[10px] text-[#A3A8C3] mt-1">
                        {new Date(act.timestamp || act.createdAt).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Status History */}
            <div className="rounded-2xl border border-[#E7E7F5] bg-white p-5 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-[#15162B]">Status History</h3>
              {statusHistory.length === 0 ? (
                <p className="text-xs text-[#85869B]">No status changes recorded.</p>
              ) : (
                <div className="space-y-3">
                  {statusHistory.map((h) => (
                    <div
                      key={h._id}
                      className="rounded-xl border border-[#EFEFFF] bg-[#F7F7FF] p-3 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#15162B]">
                          {h.previousStatus ? `${h.previousStatus} → ${h.newStatus}` : h.newStatus}
                        </span>
                      </div>
                      {h.notes && <p className="text-[11px] text-[#85869B]">{h.notes}</p>}
                      <p className="text-[10px] text-[#A3A8C3]">
                        {new Date(h.changedAt || h.createdAt).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
