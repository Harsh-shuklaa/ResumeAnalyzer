import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Trash2,
  ExternalLink,
  MapPin,
  MessageSquarePlus,
  Calendar,
  X,
  GripVertical,
} from "lucide-react";
import TrackerNav, {
  PIPELINE_STATUSES,
  STATUS_STYLES,
  WORK_MODES,
} from "../../components/tracker/TrackerNav";
import {
  addTrackerApplicationActivity,
  deleteTrackerApplication,
  fetchTrackerApplications,
  updateTrackerApplicationStatus,
} from "../../services/api";

export default function ApplicationPipelinePage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [workModeFilter, setWorkModeFilter] = useState("All");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  // Drag & drop state
  const [draggingId, setDraggingId] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);

  // Quick Note Modal
  const [noteModalApp, setNoteModalApp] = useState(null);
  const [noteText, setNoteText] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchTrackerApplications({
        search: search || undefined,
        status: statusFilter !== "All" ? statusFilter : undefined,
        workMode: workModeFilter !== "All" ? workModeFilter : undefined,
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
      });
      setItems(data.items || []);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Failed to load applications.");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, workModeFilter, dateFrom, dateTo]);

  useEffect(() => {
    const timer = setTimeout(() => {
      load();
    }, 200);
    return () => clearTimeout(timer);
  }, [load]);

  const handleStatusChange = async (id, newStatus) => {
    const prevItems = items;
    setItems((curr) =>
      curr.map((item) => (item._id === id ? { ...item, currentStatus: newStatus } : item))
    );
    try {
      await updateTrackerApplicationStatus(id, newStatus);
    } catch (err) {
      setItems(prevItems);
      setError(err?.response?.data?.message || "Failed to update status.");
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete application "${title}"? This cannot be undone.`)) return;
    try {
      await deleteTrackerApplication(id);
      setItems((curr) => curr.filter((item) => item._id !== id));
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to delete application.");
    }
  };

  const handleSaveNote = async (e) => {
    e.preventDefault();
    if (!noteModalApp || !noteText.trim()) return;
    setSavingNote(true);
    try {
      await addTrackerApplicationActivity(noteModalApp._id, {
        activityType: "Note Added",
        description: noteText.trim(),
      });
      setNoteModalApp(null);
      setNoteText("");
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to save note.");
    } finally {
      setSavingNote(false);
    }
  };

  const visibleColumns =
    statusFilter === "All"
      ? PIPELINE_STATUSES
      : PIPELINE_STATUSES.filter((s) => s === statusFilter);

  return (
    <div className="space-y-5">
      <TrackerNav
        title="Application Pipeline"
        subtitle="Drag and drop applications across stages or filter by company, role, date, and status."
      />

      {/* Filter Bar */}
      <div className="rounded-2xl border border-[#E7E7F5] bg-white p-4 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-3.5 h-3.5 text-[#85869B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search company, role, or location..."
            className="w-full rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] pl-9 pr-3 py-2 text-xs text-[#15162B] focus:bg-white focus:border-[#5525E8] focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] px-3 py-2 text-xs text-[#15162B] focus:bg-white focus:border-[#5525E8] focus:outline-none"
        >
          <option value="All">All Statuses</option>
          {PIPELINE_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={workModeFilter}
          onChange={(e) => setWorkModeFilter(e.target.value)}
          className="rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] px-3 py-2 text-xs text-[#15162B] focus:bg-white focus:border-[#5525E8] focus:outline-none"
        >
          <option value="All">All Work Modes</option>
          {WORK_MODES.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-2">
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            title="From date"
            className="w-full rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] px-2.5 py-2 text-[11px] text-[#15162B] focus:bg-white focus:border-[#5525E8] focus:outline-none"
          />
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            title="To date"
            className="w-full rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] px-2.5 py-2 text-[11px] text-[#15162B] focus:bg-white focus:border-[#5525E8] focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {error}
        </div>
      )}

      {/* 9-Stage Horizontal Kanban Board */}
      <div className="flex gap-4 overflow-x-auto pb-4 items-start">
        {visibleColumns.map((status) => {
          const colItems = items.filter((i) => i.currentStatus === status);
          const style = STATUS_STYLES[status] || STATUS_STYLES.Applied;
          const isDropTarget = dragOverCol === status;

          return (
            <div
              key={status}
              onDragOver={(e) => {
                e.preventDefault();
                if (dragOverCol !== status) setDragOverCol(status);
              }}
              onDragLeave={() => {
                if (dragOverCol === status) setDragOverCol(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                setDragOverCol(null);
                const appId = e.dataTransfer.getData("text/plain") || draggingId;
                setDraggingId(null);
                if (appId) {
                  const dragged = items.find((i) => i._id === appId);
                  if (dragged && dragged.currentStatus !== status) {
                    handleStatusChange(appId, status);
                  }
                }
              }}
              className={`min-w-[275px] w-[275px] shrink-0 rounded-2xl border p-3 space-y-3 min-h-[420px] transition ${
                isDropTarget
                  ? "border-[#5525E8] bg-[#EFEFFF]/70 ring-2 ring-[#5525E8]/20"
                  : "border-[#E7E7F5] bg-white/80"
              }`}
            >
              <div
                className={`rounded-xl border px-3 py-2 flex items-center justify-between text-xs font-bold ${style.header}`}
              >
                <span className="truncate">{status}</span>
                <span className="font-mono-num ml-2 rounded-full bg-white/80 px-2 py-0.5 text-[11px]">
                  {colItems.length}
                </span>
              </div>

              <div className="space-y-2.5">
                {loading && colItems.length === 0 ? (
                  <p className="text-[11px] text-[#85869B] text-center py-6">Loading...</p>
                ) : colItems.length === 0 ? (
                  <p className="text-[11px] text-[#A3A8C3] text-center py-8 border border-dashed border-[#E7E7F5] rounded-xl">
                    Drop application here
                  </p>
                ) : (
                  colItems.map((app) => (
                    <div
                      key={app._id}
                      draggable
                      onDragStart={(e) => {
                        setDraggingId(app._id);
                        e.dataTransfer.setData("text/plain", app._id);
                      }}
                      onDragEnd={() => {
                        setDraggingId(null);
                        setDragOverCol(null);
                      }}
                      className={`rounded-xl border border-[#E7E7F5] bg-white p-3.5 shadow-xs space-y-2.5 cursor-grab active:cursor-grabbing hover:border-[#5525E8]/40 transition ${
                        draggingId === app._id ? "opacity-50" : ""
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-1.5 min-w-0">
                          <GripVertical className="w-3.5 h-3.5 text-[#A3A8C3] mt-0.5 shrink-0" />
                          <div className="min-w-0">
                            <Link
                              to={`/tracker/applications/${app._id}`}
                              className="text-xs font-bold text-[#15162B] hover:text-[#5525E8] block truncate"
                            >
                              {app.companyName}
                            </Link>
                            <p className="text-[11px] text-[#85869B] truncate">{app.jobTitle}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setNoteModalApp(app);
                              setNoteText("");
                            }}
                            title="Add Note"
                            className="p-1 text-[#85869B] hover:text-[#5525E8] cursor-pointer"
                          >
                            <MessageSquarePlus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleDelete(app._id, `${app.jobTitle} at ${app.companyName}`)
                            }
                            title="Delete"
                            className="p-1 text-[#85869B] hover:text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-[#85869B]">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(app.applicationDate || app.createdAt).toLocaleDateString()}
                        </span>
                        {app.location && (
                          <span className="inline-flex items-center gap-1 truncate max-w-[120px]">
                            <MapPin className="w-3 h-3 shrink-0" />
                            {app.location}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <span className="rounded-md bg-[#F7F7FF] border border-[#E7E7F5] px-2 py-0.5 text-[10px] font-medium text-[#15162B]">
                          {app.workMode}
                        </span>
                        <Link
                          to={`/tracker/applications/${app._id}`}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5525E8] hover:underline"
                        >
                          Details
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      </div>

                      <select
                        value={app.currentStatus}
                        onChange={(e) => handleStatusChange(app._id, e.target.value)}
                        className="w-full rounded-lg border border-[#E7E7F5] bg-[#F7F7FF] px-2 py-1.5 text-[11px] font-medium text-[#15162B] focus:outline-none focus:border-[#5525E8]"
                      >
                        {PIPELINE_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            Move to: {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Note Modal */}
      {noteModalApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#E7E7F5] bg-white p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#15162B]">Add Activity Note</h3>
                <p className="text-xs text-[#85869B]">
                  {noteModalApp.jobTitle} at {noteModalApp.companyName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNoteModalApp(null)}
                className="p-1 rounded-lg text-[#85869B] hover:bg-[#F7F7FF] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveNote} className="space-y-3">
              <textarea
                rows={4}
                required
                placeholder="Write a note (e.g., Recruiter called to schedule screening)..."
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                className="w-full rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] p-3 text-xs text-[#15162B] focus:bg-white focus:border-[#5525E8] focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNoteModalApp(null)}
                  className="rounded-xl border border-[#E7E7F5] px-3.5 py-2 text-xs font-semibold text-[#15162B] hover:bg-[#F7F7FF] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingNote}
                  className="rounded-xl bg-[#5525E8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#461bc9] disabled:opacity-60 cursor-pointer"
                >
                  {savingNote ? "Saving..." : "Save Note"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
