import { useEffect, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import {
  createApplication,
  deleteApplication,
  fetchApplications,
  updateApplicationStatus,
} from "../services/api";

const COLUMNS = [
  { id: "Applied", headerBg: "bg-blue-50 text-blue-700 border-blue-200" },
  { id: "Shortlisted", headerBg: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  { id: "Interview", headerBg: "bg-indigo-50 text-[#5525E8] border-indigo-200" },
  { id: "Rejected", headerBg: "bg-rose-50 text-rose-700 border-rose-200" },
  { id: "Offered", headerBg: "bg-teal-50 text-teal-700 border-teal-200" },
];

export default function TrackerPage() {
  const [items, setItems] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    company_name: "",
    job_role: "",
    applied_date: new Date().toISOString().slice(0, 10),
    resume_version: "Resume.pdf",
    match_score: 85,
    status: "Applied",
  });

  const load = async () => {
    try {
      const data = await fetchApplications();
      setItems(data.items || []);
    } catch {
      // Backend might be offline
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.company_name.trim() || !form.job_role.trim()) return;
    await createApplication(form);
    setForm((f) => ({ ...f, company_name: "", job_role: "" }));
    setShowAdd(false);
    await load();
  };

  const handleMove = async (id, status) => {
    await updateApplicationStatus(id, status);
    await load();
  };

  const handleDelete = async (id) => {
    await deleteApplication(id);
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#15162B]">Job Application Tracker</h1>
          <p className="text-xs sm:text-sm text-[#85869B] mt-0.5">
            Track all your job applications in one place.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd((s) => !s)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#5525E8] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#461bc9] cursor-pointer"
        >
          {showAdd ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showAdd ? "Close" : "Add Job"}
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="rounded-2xl border border-[#E7E7F5] bg-white p-5 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3"
        >
          <input
            type="text"
            placeholder="Company (e.g. Google)"
            value={form.company_name}
            onChange={(e) => setForm({ ...form, company_name: e.target.value })}
            required
            className="rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] px-3 py-2 text-xs text-[#15162B] focus:bg-white focus:border-[#5525E8] focus:outline-none"
          />
          <input
            type="text"
            placeholder="Role (e.g. Frontend Dev)"
            value={form.job_role}
            onChange={(e) => setForm({ ...form, job_role: e.target.value })}
            required
            className="rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] px-3 py-2 text-xs text-[#15162B] focus:bg-white focus:border-[#5525E8] focus:outline-none"
          />
          <input
            type="date"
            value={form.applied_date}
            onChange={(e) => setForm({ ...form, applied_date: e.target.value })}
            className="rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] px-3 py-2 text-xs text-[#15162B] focus:bg-white focus:border-[#5525E8] focus:outline-none"
          />
          <input
            type="number"
            min="0"
            max="100"
            value={form.match_score}
            onChange={(e) => setForm({ ...form, match_score: Number(e.target.value) })}
            className="rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] px-3 py-2 text-xs text-[#15162B] focus:bg-white focus:border-[#5525E8] focus:outline-none"
          />
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            className="rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] px-3 py-2 text-xs text-[#15162B] focus:bg-white focus:border-[#5525E8] focus:outline-none"
          >
            {COLUMNS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.id}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-xl bg-[#5525E8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#461bc9] cursor-pointer"
          >
            Save Job
          </button>
        </form>
      )}

      {/* 5-Column Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4 items-start">
        {COLUMNS.map((col) => {
          const colItems = items.filter((i) => i.status === col.id);
          return (
            <div
              key={col.id}
              className="rounded-2xl border border-[#E7E7F5] bg-white/70 p-3 space-y-3 min-h-[340px]"
            >
              <div
                className={`rounded-xl border px-3 py-2 flex items-center justify-between text-xs font-bold ${col.headerBg}`}
              >
                <span>
                  {col.id} ({colItems.length})
                </span>
              </div>

              <div className="space-y-2.5">
                {colItems.map((app) => (
                  <div
                    key={app.id}
                    className="rounded-xl border border-[#E7E7F5] bg-white p-3.5 shadow-xs space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-[#15162B]">{app.company_name}</p>
                        <p className="text-[11px] text-[#85869B]">{app.job_role}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDelete(app.id)}
                        className="text-[#85869B] hover:text-rose-600 cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#85869B]">{app.applied_date}</span>
                      <span className="font-mono-num font-bold text-[#5525E8]">
                        {app.match_score}%
                      </span>
                    </div>

                    <select
                      value={app.status}
                      onChange={(e) => handleMove(app.id, e.target.value)}
                      className="w-full rounded-lg border border-[#E7E7F5] bg-[#F7F7FF] px-2 py-1 text-[11px] font-medium text-[#15162B] focus:outline-none focus:border-[#5525E8]"
                    >
                      {COLUMNS.map((c) => (
                        <option key={c.id} value={c.id}>
                          Move to: {c.id}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
